from rest_framework import serializers

from hiring.models import JobPosting


class PostJobPostingSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobPosting
        fields = ["title", "requisites", "required_education", "salary_range"]


class PutJobPostingSerializer(serializers.Serializer):
    dirty_fields = serializers.DictField()
