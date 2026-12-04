def calculate_analytics(repository: dict, languages: dict, contributors: list, commits: list) -> dict:
    total_contributions = sum(user.get("contributions", 0) for user in contributors)

    return {
        "total_stars": repository["stargazers_count"],
        "total_forks": repository["forks_count"],
        "open_issues": repository["open_issues_count"],
        "repository_size": repository["size"],
        "total_contributors": len(contributors),
        "total_commits_displayed": len(commits),
        "total_contributions": total_contributions,
        "languages": languages,
    }
