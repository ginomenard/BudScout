import unittest
from scripts.review_ohio_gis import parse_features

class GISAddressValidation(unittest.TestCase):
    def fixture(self, **overrides):
        attrs = dict(user_lic_1="CCD123456-00", user_dispe="Fictional", user_stree="1 Example St", user_city="Cleveland", user_zip="44101")
        attrs.update(overrides)
        return {"features": [{"attributes": attrs, "geometry": {"x": -81.7, "y": 41.5}}]}

    def test_valid_address(self):
        self.assertEqual(parse_features(self.fixture())["CCD123456-00"]["zip"], "44101")

    def test_missing_address(self):
        with self.assertRaisesRegex(ValueError, "address"):
            parse_features(self.fixture(user_stree=""))

    def test_invalid_zip(self):
        for value in ("", "ABCDE", "123456"):
            with self.subTest(value=value), self.assertRaisesRegex(ValueError, "ZIP"):
                parse_features(self.fixture(user_zip=value))
