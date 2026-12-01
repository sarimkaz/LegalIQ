from sqlalchemy import text

def update_judge_stats(db, judge_names: list, verdict_type: str):
    """Updates win/loss/bail stats for each judge after a case is processed."""
    for judge in judge_names:
        db.execute(text("""
            INSERT INTO judge_analytics (judge_name, total_cases)
            VALUES (:name, 1)
            ON CONFLICT (judge_name) DO UPDATE
            SET total_cases = judge_analytics.total_cases + 1
        """), {"name": judge})

        if verdict_type in ("conviction",):
            db.execute(text("""
                UPDATE judge_analytics SET conviction_count = conviction_count + 1
                WHERE judge_name = :name
            """), {"name": judge})
        elif verdict_type in ("acquittal",):
            db.execute(text("""
                UPDATE judge_analytics SET acquittal_count = acquittal_count + 1
                WHERE judge_name = :name
            """), {"name": judge})

    db.commit()