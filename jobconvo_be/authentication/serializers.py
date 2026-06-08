from utils.enums import EDUCATION_LEVELS
from rest_framework import serializers


class ExperienceSerializer(serializers.Serializer):
    company_name = serializers.CharField()
    position = serializers.CharField()
    description = serializers.CharField()
    start_date = serializers.DateField()
    end_date = serializers.DateField(required=False, allow_null=True)
    current = serializers.BooleanField(required=False, default=False)


class SingupSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
    user_type = serializers.ChoiceField(choices=[('candidate', 'Candidate'), ('company', 'Company')])
    company_name = serializers.CharField(required=False)
    salary_expectation = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    last_education = serializers.ChoiceField(choices=EDUCATION_LEVELS, required=False)
    experiences = ExperienceSerializer(many=True, required=False)

    def validate(self, data):
        if data["user_type"] == "candidate":
            if "last_education" not in data:
                raise serializers.ValidationError({"last_education": "Este campo é obrigatório."})
            if "salary_expectation" not in data:
                raise serializers.ValidationError({"salary_expectation": "Este campo é obrigatório."})

        if data["user_type"] == "company" and not data.get("company_name"):
            raise serializers.ValidationError({"company_name": "Este campo é obrigatório."})

        return data


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
    user_type = serializers.ChoiceField(choices=[('candidate', 'Candidate'), ('company', 'Company')])


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()


class ProfileSerializer(serializers.Serializer):
    company_name = serializers.CharField(required=False)
    salary_expectation = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)
    last_education = serializers.ChoiceField(choices=EDUCATION_LEVELS, required=False)
    experiences = ExperienceSerializer(many=True, required=False)
