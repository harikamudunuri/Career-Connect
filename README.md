# Career Connect – Job Portal

Career Connect is a web-based job portal developed to connect job seekers with recruiters. It allows users to explore job opportunities, apply for jobs, and manage recruitment activities through a simple and user-friendly interface.

## Features

### Job Seekers
- User registration and login
- Browse available job opportunities
- Search, filter, and sort jobs
- View job details
- Apply for jobs
- Upload resumes
- Track application status

### Recruiters
- Recruiter registration and login
- Create and manage job postings
- Edit and delete job listings
- View applicants
- Update application statuses

### Other Features
- Role-based authentication
- Django backend
- MySQL database integration
- Responsive frontend
- Django admin panel

## Technologies Used

**Frontend**
- HTML
- CSS
- JavaScript

**Backend**
- Python
- Django

**Database**
- MySQL

**Tools**
- Visual Studio Code
- Git and GitHub

## Project Structure

```text
Career-Connect/
│
├── backend/
│   ├── accounts/
│   ├── applications/
│   ├── jobs/
│   ├── config/
│   ├── static/
│   ├── templates/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/harikamudunuri/Career-Connect.git
cd Career-Connect
```

### 2. Create a Virtual Environment

```bash
cd backend
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend/` folder.

Add your own configuration:

```env
DJANGO_SECRET_KEY=your_generated_secret_key
DB_NAME=career_connect
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=localhost
DB_PORT=3306
```

Never upload your `.env` file or expose your database password.

### 5. Configure MySQL

Create a MySQL database named:

```sql
CREATE DATABASE career_connect;
```

Make sure MySQL Server is running and your database credentials are correct.

### 6. Apply Database Migrations

```bash
python manage.py migrate
```

### 7. Start the Development Server

```bash
python manage.py runserver
```

Open your browser and visit:

http://127.0.0.1:8000/

## Future Enhancements

- Email notifications
- Advanced job recommendations
- Recruiter analytics dashboard
- Improved application tracking
- Cloud-based resume storage

## Author

**Career Connect – Job Portal Project**

Developed as a B.Tech Computer Science and Engineering project.

## License

This project is available for educational purposes.