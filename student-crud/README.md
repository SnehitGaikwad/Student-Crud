# Student Management App

A responsive Student Management CRUD application built with **React + Vite**, **Axios**, and **JSON Server**.

## Features

- Create, read, update and delete student records
- Form validation for required fields, email format and numeric fees
- Loading and error states
- Search students by name
- Filter students by course
- Client-side pagination (3 records per page)
- Responsive layout

## Requirements

- Node.js (LTS recommended)
- npm

## Setup and run

1. Clone or download this repository.
2. Open the project folder in a terminal.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start JSON Server in terminal 1:

   ```bash
   npm run server
   ```

   The API is available at `http://localhost:5000/students`.

5. Start Vite in terminal 2:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite (usually `http://localhost:5173`).

Keep both terminals running while using the app.

## Project structure

```text
student-crud/
├── db.json
├── index.html
├── package.json
├── README.md
└── src/
    ├── api.js
    ├── App.jsx
    ├── App.css
    └── main.jsx
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/students` | Get all students |
| POST | `/students` | Add a student |
| PUT | `/students/:id` | Update a student |
| DELETE | `/students/:id` | Delete a student |

JSON Server stores changes in `db.json`. The included sample data is restored only if you replace the file with the original sample content.

## Production build

```bash
npm run build
npm run preview
```

## GitHub submission

Create a **public** repository named `student-crud`, then run these commands from this project folder (replace the username with your GitHub username):

```bash
git init
git add .
git commit -m "Build Student Management CRUD app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/student-crud.git
git push -u origin main
```

After pushing, your repository link will be:

`https://github.com/YOUR-USERNAME/student-crud`
