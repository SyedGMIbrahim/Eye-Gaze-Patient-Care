import json
from unittest.mock import patch

from django.test import TestCase, override_settings

from .models import Patient


class EmergencyAlertEmailTests(TestCase):
    def setUp(self):
        self.patient = Patient.objects.create(
            Patient_id="USER001",
            name="Test Patient",
            phone_num="1234567890",
            window_count=2,
        )

    def _post_emergency(self):
        return self.client.post(
            "/Eye_Gaze_App/AI_API/",
            data=json.dumps(
                {
                    "User_ID": self.patient.Patient_id,
                    "Time_Window": "14:35:10-14:35:20",
                    "Mean_Gaze_Deviation": 4.1,
                    "Max_Gaze_Deviation": 8.7,
                    "Blink_Rate": 3,
                    "Avg_Fixation_Duration": 0.34,
                    "Max_Fixation_Duration": 0.8,
                    "Head_Movement": 1.2,
                    "Gaze_Stability": 0.42,
                    "Emergency_Button": 0,
                    "Prediction": "ABNORMAL",
                    "Confidence": 0.99,
                    "Severity": "HIGH",
                }
            ),
            content_type="application/json",
        )

    @override_settings(EMERGENCY_ALERT_RECIPIENTS=["caregiver@example.test"])
    def test_sends_alert_to_configured_recipients(self):
        with patch("Eye_Gaze_App.views.send_mail") as send_mail:
            response = self._post_emergency()

        self.assertEqual(response.status_code, 200)
        send_mail.assert_called_once_with(
            "Emergency alert",
            "Patient is in emergency.",
            None,
            ["caregiver@example.test"],
            fail_silently=False,
        )

    @override_settings(EMERGENCY_ALERT_RECIPIENTS=[])
    def test_logs_warning_when_no_recipients_are_configured(self):
        with patch("Eye_Gaze_App.views.send_mail") as send_mail:
            with self.assertLogs("Eye_Gaze_App.views", level="WARNING"):
                response = self._post_emergency()

        self.assertEqual(response.status_code, 200)
        send_mail.assert_not_called()
