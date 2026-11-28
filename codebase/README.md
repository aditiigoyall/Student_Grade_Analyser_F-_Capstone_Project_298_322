# Student Grade Analyzer (F#)

A beginner-friendly final-year capstone starter project built with **F#**, **ASP.NET Core**, HTML, CSS and JavaScript.

The application provides a simple dashboard for recording marks and reviewing student performance. It is an original starter implementation inspired by common student grade-analysis features; it is not a copy of another GitHub repository.

## Features

- Dashboard with total records, average percentage, pass count and fail count.
- Add a student's marks for a subject.
- Automatically calculate percentage and grade.
- Search student records by student name or subject.
- Delete a student record.
- Grade distribution chart.
- Responsive layout for desktop and mobile.
- Sample records so the dashboard is populated on first launch.

## Technology

- F# and .NET 10
- ASP.NET Core Minimal API
- HTML, CSS and JavaScript
- Chart.js for the grade distribution chart

## Requirements

Install the **.NET 10 SDK**. You can check your installation with:

```bash
dotnet --version
```

## Run the project

1. Extract the ZIP file.
2. Open a terminal in the `Student-Grade-Analyzer-FSharp` folder.
3. Restore dependencies:

   ```bash
   dotnet restore
   ```

4. Start the application:

   ```bash
   dotnet run
   ```

5. Open the local address printed in the terminal. It is usually similar to `http://localhost:5000` or `https://localhost:7000`.

If the terminal prints more than one address, use the HTTP address first.

## Project structure

```text
Student-Grade-Analyzer-FSharp/
├── Program.fs                 # F# API and grade calculation
├── StudentGradeAnalyzer.fsproj
├── README.md
├── LICENSE
├── .gitignore
└── wwwroot/
    ├── index.html              # Dashboard page
    ├── styles.css              # Page styling
    └── app.js                  # Dashboard interactions
```

## Grade calculation

The project calculates percentage using:

`Percentage = (Marks Obtained / Total Marks) * 100`

The default grade scale is:

| Percentage | Grade |
|---|---|
| 90–100 | A+ |
| 80–89.99 | A |
| 70–79.99 | B |
| 60–69.99 | C |
| 50–59.99 | D |
| Below 50 | F |

The dashboard counts a record as a pass at 40% or above. You can change these rules in `Program.fs` to match your college's grading policy.

## Important note about data

This beginner version stores records in memory. The five sample records are loaded when the server starts, and records added or deleted during a run are not saved after the server is stopped.

A useful next development step is to add SQLite or PostgreSQL so student records remain saved between runs. Other possible extensions include student login, teacher/admin roles, semester-wise GPA/CGPA, PDF reports, attendance, and performance prediction.

## Upload to GitHub

1. Create a new empty repository on GitHub.
2. Extract this ZIP file.
3. Upload the **contents** of the extracted folder to the repository (including `Program.fs`, the project file, `README.md` and `wwwroot`).
4. Commit the files.

Do not upload `bin/` or `obj/` folders if they are generated on your computer; `.gitignore` excludes them.

## Learning guide

If you are new to F#, start by reading `Program.fs` from top to bottom:

1. The `Student` and `StudentInput` record types describe the data.
2. `calculateGrade` converts a percentage into a grade.
3. `students` holds the sample records.
4. `MapGet` returns records and dashboard statistics.
5. `MapPost` validates and adds a record.
6. `MapDelete` removes a record.

The frontend files call these API routes using JavaScript `fetch`.
