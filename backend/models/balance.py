from backend.database import db


class Balance(db.Model):
    __tablename__ = "balances"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    group_id = db.Column(db.Integer, db.ForeignKey("groups.id"), nullable=False)
    amount_owed = db.Column(db.Float, nullable=False, default=0.0)

    user = db.relationship("User", back_populates="balances")
    group = db.relationship("Group", back_populates="balances")

    __table_args__ = (
        db.UniqueConstraint("user_id", "group_id", name="uq_user_group_balance"),
    )

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "group_id": self.group_id,
            "amount_owed": self.amount_owed,
        }

