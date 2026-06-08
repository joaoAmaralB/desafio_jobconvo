from authentication.serializers import ForgotPasswordSerializer, LoginSerializer, ProfileSerializer, SingupSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from authentication.models import Candidate, Experience, User
from django.contrib.auth.models import Group
from django.db import IntegrityError, transaction
from django.contrib.auth import authenticate, login, logout
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework.permissions import AllowAny


class MeView(APIView):
    def get(self, request):
        if not request.user.is_authenticated:
            return Response(status=status.HTTP_401_UNAUTHORIZED)

        return Response(
            {
                "email": request.user.email,
                "user_type": request.user.groups.first().name if request.user.groups.exists() else None,
            },
            status=status.HTTP_200_OK,
        )


class ProfileView(APIView):
    def get(self, request):
        if not request.user.is_authenticated:
            return Response(status=status.HTTP_401_UNAUTHORIZED)

        user_type = request.user.groups.first().name if request.user.groups.exists() else None
        response = {
            "email": request.user.email,
            "user_type": user_type,
        }

        if user_type == "company":
            response["company_name"] = request.user.first_name

        if user_type == "candidate":
            try:
                candidate = Candidate.objects.prefetch_related("experiences").get(user=request.user)
            except Candidate.DoesNotExist:
                return Response({"message": "Perfil de candidato não encontrado."}, status=status.HTTP_404_NOT_FOUND)

            response.update({
                "last_education": candidate.last_education,
                "salary_expectation": candidate.salary_expectation,
                "experiences": [
                    {
                        "company_name": experience.company_name,
                        "position": experience.position,
                        "description": experience.description,
                        "start_date": experience.start_date,
                        "end_date": experience.end_date,
                        "current": experience.current,
                    }
                    for experience in candidate.experiences.all()
                ],
            })

        return Response(response, status=status.HTTP_200_OK)

    def put(self, request):
        if not request.user.is_authenticated:
            return Response(status=status.HTTP_401_UNAUTHORIZED)

        serializer = ProfileSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serialized_data = serializer.validated_data

        user_type = request.user.groups.first().name if request.user.groups.exists() else None

        with transaction.atomic():
            if user_type == "company" and "company_name" in serialized_data:
                request.user.first_name = serialized_data["company_name"]
                request.user.save(update_fields=["first_name"])

            if user_type == "candidate":
                try:
                    candidate = Candidate.objects.get(user=request.user)
                except Candidate.DoesNotExist:
                    return Response({"message": "Perfil de candidato não encontrado."}, status=status.HTTP_404_NOT_FOUND)

                if "last_education" in serialized_data:
                    candidate.last_education = serialized_data["last_education"]

                if "salary_expectation" in serialized_data:
                    candidate.salary_expectation = serialized_data["salary_expectation"]

                candidate.save()

                if "experiences" in serialized_data:
                    candidate.experiences.all().delete()
                    for experience in serialized_data["experiences"]:
                        Experience.objects.create(
                            candidate=candidate,
                            company_name=experience.get("company_name"),
                            position=experience.get("position"),
                            description=experience.get("description"),
                            start_date=experience.get("start_date"),
                            end_date=experience.get("end_date"),
                            current=experience.get("current", False),
                        )

        return Response({"message": "Perfil atualizado com sucesso!"}, status=status.HTTP_200_OK)


class RegisterView(APIView):
    def post(self, request):
        serializer = SingupSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        serialized_data = serializer.validated_data

        user_type = serialized_data['user_type']
        email = serialized_data['email']
        password = serialized_data['password']

        with transaction.atomic():
            try:
                user = User.objects.create_user(
                    username=email,
                    email=email,
                    password=password,
                    first_name=serialized_data.get('company_name', '') if user_type == 'company' else '',
                )
            except IntegrityError:
                return Response({'message': 'Usuário já existe.'}, status=status.HTTP_400_BAD_REQUEST)

            group, _ = Group.objects.get_or_create(name=user_type)
            user.groups.add(group)

            if user_type == 'candidate':
                salary_expectation = serialized_data.get('salary_expectation')
                last_education = serialized_data.get('last_education')
                experiences = serialized_data.get('experiences', [])

                candidate = Candidate.objects.create(user=user, salary_expectation=salary_expectation, last_education=last_education)

                if experiences:
                    for exp in experiences:
                        try:
                            Experience.objects.create(
                                company_name=exp.get('company_name'),
                                position=exp.get('position'),
                                description=exp.get('description'),
                                start_date=exp.get('start_date'),
                                end_date=exp.get('end_date'),
                                current=exp.get('current', False),
                                candidate=candidate
                            )
                        except IntegrityError:
                            return Response({'message': 'Erro ao criar experiências, verifique os dados informados.'}, status=status.HTTP_400_BAD_REQUEST)

        login(request, user)

        return Response({'message': 'Usuário criado com sucesso!'}, status=status.HTTP_201_CREATED)


@method_decorator(csrf_exempt, name="dispatch")
class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']
        user_type = serializer.validated_data['user_type']

        user = authenticate(
            request,
            username=email,
            password=password,
        )

        if user is None:
            return Response(
                {"message": "Credenciais inválidas"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user.groups.filter(name=user_type).exists():
            return Response(
                {"message": "Tipo de usuário incorreto"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        login(request, user)

        return Response(
            {"message": "Login realizado com sucesso!"},
            status=status.HTTP_200_OK,
        )

    def delete(self, request):
        logout(request)
        return Response({"message": "Logout realizado com sucesso!"}, status=status.HTTP_200_OK)


class ForgotPasswordView(APIView):
    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        new_password = serializer.validated_data['password']

        try:
            user = User.objects.get(email=email)
            user.set_password(new_password)
            user.save()
            return Response({'message': 'Senha atualizada com sucesso!'}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({'message': 'Usuário não encontrado.'}, status=status.HTTP_404_NOT_FOUND)


class ExperienceView(APIView):
    def get(self, request):
        candidate_id = request.GET.get('candidate_id')

        if not candidate_id:
            return Response({'message': 'ID do candidato é obrigatório.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            candidate = Candidate.objects.prefetch_related('experiences').get(id=candidate_id)
        except Candidate.DoesNotExist:
            return Response({'message': 'Candidato não encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        experiences_data = [
            {
                'id': exp.id,
                'company_name': exp.company_name,
                'position': exp.position,
                'description': exp.description,
                'start_date': exp.start_date,
                'end_date': exp.end_date,
                'current': exp.current,
            }
            for exp in candidate.experiences.all()
        ]

        return Response({'experiences': experiences_data}, status=status.HTTP_200_OK)
