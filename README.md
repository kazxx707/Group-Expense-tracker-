# Group Expense Tracker

Simple Splitwise-like group expense tracker built with Flask, PostgreSQL, SQLAlchemy, HTML, CSS, and JavaScript.

## 1. Setup Python environment

```bash
cd /Users/kavya/expense_tracker
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

## 2. Install dependencies

```bash
pip install --upgrade pip
pip install -r requirements.txt
```

## 3. Create PostgreSQL database

1. Start PostgreSQL locally.
2. Create a database:

```sql
CREATE DATABASE expense_tracker_db;
```

3. Optionally create a user and grant privileges, or reuse your default user.

4. Update the database URL if needed via the `DATABASE_URL` environment variable:

```bash
export DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/expense_tracker_db"
```

## 4. Run the app

```bash
cd /Users/kavya/expense_tracker
python app.py
```

Then open your browser at:

```text
http://127.0.0.1:5000/
```

## 5. Main API endpoints

- `POST /users` – create user
- `GET /users` – list users
- `POST /groups` – create group
- `POST /groups/<group_id>/add_user` – add user to group
- `GET /groups/<group_id>` – group details (members and expenses)
- `POST /expenses` – add expense (equal split among group members)
- `GET /expenses/groups/<group_id>/balances` – get balances for a group

