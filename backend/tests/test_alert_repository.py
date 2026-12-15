import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from app.api.schemas import AlertCreate
from app.db.database import get_journal_mode, initialize_database
from app.repositories.alerts import create_alert, list_alerts


class AlertRepositoryTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.database_path_patch = patch(
            "app.db.database.DATABASE_PATH",
            Path(self.temporary_directory.name) / "test.db",
        )
        self.database_path_patch.start()
        initialize_database()

    def tearDown(self) -> None:
        self.database_path_patch.stop()
        self.temporary_directory.cleanup()

    def test_database_uses_wal_mode(self) -> None:
        self.assertEqual(get_journal_mode(), "wal")

    def test_alert_can_be_created_and_listed(self) -> None:
        created = create_alert(
            AlertCreate(
                source="auth.log",
                severity="High",
                masked_origin="[IP_1]",
                message="Repeated failed logins",
                risk_score=0.82,
            )
        )

        alerts = list_alerts()

        self.assertEqual(len(alerts), 1)
        self.assertEqual(alerts[0].id, created.id)
        self.assertEqual(alerts[0].masked_origin, "[IP_1]")
        self.assertEqual(alerts[0].status, "Open")


if __name__ == "__main__":
    unittest.main()
