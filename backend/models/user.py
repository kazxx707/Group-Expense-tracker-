from backend.database import db


user_group_association = db.Table(
    "user_group_association",
    db.Column("user_id", db.Integer, db.ForeignKey("users.id"), primary_key=True),
    db.Column("group_id", db.Integer, db.ForeignKey("groups.id"), primary_key=True),
)


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)

    groups = db.relationship(
        "Group",
        secondary=user_group_association,
        back_populates="members",
    )
    expenses_paid = db.relationship("Expense", back_populates="payer", lazy=True)
    balances = db.relationship("Balance", back_populates="user", lazy=True)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "email": self.email}

