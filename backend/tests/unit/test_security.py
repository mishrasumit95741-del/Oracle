import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

from app.core.security import hash_password, needs_rehash, verify_password


def test_hash_and_verify_password():
    hashed = hash_password("s3cret-pass")
    assert hashed != "s3cret-pass"
    assert verify_password("s3cret-pass", hashed) is True


def test_verify_rejects_wrong_password():
    hashed = hash_password("correct-horse")
    assert verify_password("wrong", hashed) is False


def test_verify_rejects_invalid_hash():
    assert verify_password("anything", "not-a-hash") is False


def test_needs_rehash_false_for_fresh_hash():
    hashed = hash_password("battery-staple")
    assert needs_rehash(hashed) is False