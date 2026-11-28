open System
open System.Collections.Generic
open Microsoft.AspNetCore.Builder
open Microsoft.AspNetCore.Http
open Microsoft.Extensions.Hosting

// A simple record to represent one student's marks in one subject.
type Student =
    {
        Id: int
        Name: string
        Subject: string
        Marks: int
        TotalMarks: int
        Grade: string
    }

// Data received from the form. The server calculates the ID and grade.
type StudentInput =
    {
        Name: string
        Subject: string
        Marks: int
        TotalMarks: int
    }

let calculateGrade percentage =
    if percentage >= 90.0 then "A+"
    elif percentage >= 80.0 then "A"
    elif percentage >= 70.0 then "B"
    elif percentage >= 60.0 then "C"
    elif percentage >= 50.0 then "D"
    else "F"

let builder = WebApplication.CreateBuilder(args)
let app = builder.Build()

// Beginner-friendly in-memory sample data.
// The data resets whenever the application is restarted.
let students = ResizeArray<Student>(
    [
        { Id = 1; Name = "Aarav Sharma"; Subject = "Mathematics"; Marks = 88; TotalMarks = 100; Grade = "A" }
        { Id = 2; Name = "Diya Verma"; Subject = "Programming"; Marks = 95; TotalMarks = 100; Grade = "A+" }
        { Id = 3; Name = "Kabir Singh"; Subject = "Database Systems"; Marks = 62; TotalMarks = 100; Grade = "C" }
        { Id = 4; Name = "Meera Gupta"; Subject = "Mathematics"; Marks = 45; TotalMarks = 100; Grade = "F" }
        { Id = 5; Name = "Rohan Das"; Subject = "Programming"; Marks = 78; TotalMarks = 100; Grade = "B" }
    ]
)

app.UseDefaultFiles() |> ignore
app.UseStaticFiles() |> ignore

// Return all student records.
app.MapGet(
    "/api/students",
    Func<IResult>(fun () -> Results.Ok(students |> Seq.toList))
) |> ignore

// Add a student record after checking the submitted values.
app.MapPost(
    "/api/students",
    Func<StudentInput, IResult>(fun input ->
        let name = if isNull input.Name then "" else input.Name.Trim()
        let subject = if isNull input.Subject then "" else input.Subject.Trim()

        if String.IsNullOrWhiteSpace(name) || String.IsNullOrWhiteSpace(subject) then
            Results.BadRequest("Please enter both a student name and a subject.")
        elif input.TotalMarks <= 0 || input.Marks < 0 || input.Marks > input.TotalMarks then
            Results.BadRequest("Marks must be between zero and the total marks.")
        else
            let percentage = float input.Marks / float input.TotalMarks * 100.0
            let nextId =
                if students.Count = 0 then 1
                else (students |> Seq.maxBy (fun student -> student.Id)).Id + 1

            let newStudent =
                {
                    Id = nextId
                    Name = name
                    Subject = subject
                    Marks = input.Marks
                    TotalMarks = input.TotalMarks
                    Grade = calculateGrade percentage
                }

            students.Add(newStudent)
            Results.Created($"/api/students/{newStudent.Id}", newStudent)
    )
) |> ignore

// Delete a student record using its ID.
app.MapDelete(
    "/api/students/{id:int}",
    Func<int, IResult>(fun id ->
        let removedCount = students.RemoveAll(fun student -> student.Id = id)
        if removedCount = 0 then Results.NotFound("Student record was not found.")
        else Results.Ok("Student record deleted.")
    )
) |> ignore

// Return summary values used by the dashboard cards.
app.MapGet(
    "/api/stats",
    Func<IResult>(fun () ->
        let totalRecords = students.Count
        let averagePercentage =
            if totalRecords = 0 then 0.0
            else
                students
                |> Seq.averageBy (fun student ->
                    float student.Marks / float student.TotalMarks * 100.0)

        let passCount =
            students
            |> Seq.filter (fun student ->
                float student.Marks / float student.TotalMarks * 100.0 >= 40.0)
            |> Seq.length

        Results.Ok(
            {|
                totalRecords = totalRecords
                averagePercentage = Math.Round(averagePercentage, 1)
                passCount = passCount
                failCount = totalRecords - passCount
            |}
        )
    )
) |> ignore

app.Run()
