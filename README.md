# Mess Management System (Campus Eats)

This is a full-stack application built with Vanilla HTML/CSS/JS (Frontend) and Python Flask + MySQL (Backend).

## Step 1: Database Setup
1. Open your MySQL client (e.g., MySQL Workbench).
2. Open `backend/setup_database.sql`, copy all the text, paste it into your query window, and click **Run/Execute**. This creates the database and all necessary tables.
3. Open `backend/config.py` and make sure your MySQL login details are correct. Change `root:password` to your actual MySQL username and password on this line:
   `SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'mysql+pymysql://root:password@localhost/mess_db'`

## Step 2: Backend Setup (Flask Server)
1. Open up a terminal/command prompt and navigate to the `backend` folder where you placed the project:
   ```bash
   cd path/to/project_folder/backend
   ```
2. *(Highly Recommended)* Create a virtual environment so packages don't mess up your system:
   ```bash
   python -m venv venv
   # On Windows, activate it:
   venv\Scripts\activate
   # On Mac/Linux, activate it:
   source venv/bin/activate
   ```
3. Install all the required Python libraries:
   ```bash
   pip install -r requirements.txt
   ```
4. **Email Config:** Open `backend/config.py`. Replace `MAIL_USERNAME` with your Gmail address and `MAIL_PASSWORD` with a 16-character [Google App Password](https://support.google.com/accounts/answer/185833). (If you skip this, registration will still work, but it will print an error about failing to send the email).
5. Start the backend server!
   ```bash
   python app.py
   ```
   *(Keep this terminal open, the server runs on `http://127.0.0.1:5000`)*

## Step 3: Frontend Setup
1. You literally just need to open the file! Double-click `index.html` in your main project folder to open it in your web browser.
2. The frontend will automatically talk to the backend running in the terminal.
3. Try signing up and verifying your email!
