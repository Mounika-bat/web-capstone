import os

import requests
from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

API_ROOT = "https://api.github.com"
TIMEOUT_SECONDS = 15


def _get(path: str, *, params: dict | None = None):
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    token = os.getenv("GITHUB_TOKEN")
    if token:
        headers["Authorization"] = f"Bearer {token}"

    try:
        response = requests.get(
            f"{API_ROOT}{path}",
            headers=headers,
            params=params,
            timeout=TIMEOUT_SECONDS,
        )
    except requests.RequestException as error:
        raise HTTPException(status_code=502, detail="Unable to connect to the GitHub API.") from error

    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="Repository not found or not publicly accessible.")
    if response.status_code == 403 and response.headers.get("X-RateLimit-Remaining") == "0":
        raise HTTPException(
            status_code=429,
            detail="GitHub API rate limit reached. Configure GITHUB_TOKEN in backend/.env and try again.",
        )
    if not response.ok:
        raise HTTPException(status_code=502, detail=f"GitHub API returned status {response.status_code}.")
    return response.json()


def get_repository(owner: str, repo: str) -> dict:
    return _get(f"/repos/{owner}/{repo}")


def get_languages(owner: str, repo: str) -> dict:
    return _get(f"/repos/{owner}/{repo}/languages")


def get_contributors(owner: str, repo: str) -> list:
    return _get(f"/repos/{owner}/{repo}/contributors", params={"per_page": 100})


def get_commits(owner: str, repo: str) -> list:
    return _get(f"/repos/{owner}/{repo}/commits", params={"per_page": 10})
