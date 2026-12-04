from datetime import datetime
import os

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from analytics import calculate_analytics
from database import Base, engine, get_db
from github_api import get_commits, get_contributors, get_languages, get_repository
from models import Commit, Contributor, Repository, RepositoryStats

load_dotenv()
Base.metadata.create_all(bind=engine)

app = FastAPI(title="GitHub Repository Analytics API", version="1.0.0")
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["*"],
)


def _commit_date(value):
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


@app.get("/")
def home():
    return {"message": "GitHub Analytics API is running"}


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/repository/{owner}/{repo}")
def repository_analytics(owner: str, repo: str, db: Session = Depends(get_db)):
    try:
        repository_data = get_repository(owner, repo)
        languages = get_languages(owner, repo)
        contributors = get_contributors(owner, repo)
        commits = get_commits(owner, repo)
    except HTTPException:
        raise

    analytics = calculate_analytics(repository_data, languages, contributors, commits)

    try:
        saved_repo = db.query(Repository).filter_by(owner=owner, repo_name=repo).first()
        if saved_repo is None:
            saved_repo = Repository(owner=owner, repo_name=repo)
            db.add(saved_repo)

        saved_repo.description = repository_data.get("description")
        saved_repo.language = repository_data.get("language")
        saved_repo.stars = analytics["total_stars"]
        saved_repo.forks = analytics["total_forks"]
        saved_repo.open_issues = analytics["open_issues"]
        saved_repo.repo_size = analytics["repository_size"]
        db.flush()

        saved_repo.history.append(
            RepositoryStats(
                stars=analytics["total_stars"],
                forks=analytics["total_forks"],
                open_issues=analytics["open_issues"],
            )
        )

        saved_repo.contributors.clear()
        saved_repo.contributors.extend(
            Contributor(username=user["login"], contributions=user.get("contributions", 0))
            for user in contributors
            if user.get("login")
        )

        saved_repo.commits.clear()
        saved_repo.commits.extend(
            Commit(
                commit_message=item.get("commit", {}).get("message", ""),
                author=(item.get("commit", {}).get("author") or {}).get("name") or "Unknown",
                commit_date=_commit_date((item.get("commit", {}).get("author") or {}).get("date")),
            )
            for item in commits
        )
        db.commit()
    except SQLAlchemyError as error:
        db.rollback()
        raise HTTPException(status_code=500, detail="Unable to save repository analytics.") from error

    return {
        "repository": {
            "name": repository_data["name"],
            "full_name": repository_data["full_name"],
            "description": repository_data.get("description"),
            "html_url": repository_data["html_url"],
            "language": repository_data.get("language"),
        },
        "analytics": analytics,
        "contributors": [
            {"username": user["login"], "contributions": user.get("contributions", 0)}
            for user in contributors
            if user.get("login")
        ][:10],
        "commits": [
            {
                "message": item.get("commit", {}).get("message", ""),
                "author": (item.get("commit", {}).get("author") or {}).get("name") or "Unknown",
                "date": (item.get("commit", {}).get("author") or {}).get("date"),
            }
            for item in commits
        ],
    }


@app.get("/api/history")
def repository_history(limit: int = Query(default=20, ge=1, le=100), db: Session = Depends(get_db)):
    records = (
        db.query(RepositoryStats, Repository)
        .join(Repository, Repository.id == RepositoryStats.repo_id)
        .order_by(RepositoryStats.recorded_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "full_name": f"{repository.owner}/{repository.repo_name}",
            "stars": stats.stars,
            "forks": stats.forks,
            "open_issues": stats.open_issues,
            "recorded_at": stats.recorded_at,
        }
        for stats, repository in records
    ]
