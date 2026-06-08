from django.urls import path
from hiring.views import ApplicationView, PostingView, ReportView


urlpatterns = [
    path('postings/', PostingView.as_view(), name='job_postings'),
    path('postings/<int:posting_id>/', PostingView.as_view()),
    path('postings/<int:posting_id>/applications/', ApplicationView.as_view()),
    path('applications/', ApplicationView.as_view(), name='applications'),
    path('applications/<int:application_id>/', ApplicationView.as_view()),
    path('reports/', ReportView.as_view(), name='reports'),
]
