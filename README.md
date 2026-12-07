

ADVANCED TASK MANAGER



Course: Team Project – IT

Student ID: 73505

Application: vistula-task-manager-extended

Version: 1.0.0



1\. PROJECT DESCRIPTION



The Advanced Task Manager is a web application developed using HTML, CSS, JavaScript and Supabase.



It allows users to manage tasks, organise them into categories and filter them according to their completion status.



All task and category data is stored in a Supabase PostgreSQL database.



2\. TECHNOLOGIES USED



\- HTML5

\- CSS3

\- JavaScript

\- Supabase PostgreSQL

\- Supabase REST API

\- Git and GitHub

\- GitHub Pages



3\. APPLICATION FEATURES



\- Display tasks.

\- Create new tasks.

\- Edit existing tasks.

\- Delete tasks.

\- Mark tasks as completed or incomplete.

\- Create new categories.

\- Assign categories to tasks.

\- Change task categories.

\- Display category names next to tasks.

\- Filter tasks by category.

\- Filter tasks by completion status.

\- Store data persistently in Supabase.



4\. DATABASE STRUCTURE



The application uses two database tables.



Categories



\- id: BIGINT, primary key, automatically generated.

\- name: TEXT, required and unique.



Default categories:

\- University

\- Work

\- Personal



Tasks



\- id: BIGINT, primary key, automatically generated.

\- title: TEXT, required.

\- description: TEXT, optional.

\- completed: BOOLEAN, default false.

\- category\_id: BIGINT, foreign key referencing categories.id.



Database Relationship



The database uses a one-to-many relationship between categories and tasks.



Each task belongs to one category, while one category can contain multiple tasks.



5\. SUPABASE REST API



The application communicates with Supabase using its REST API.



Retrieve all categories:

GET /rest/v1/categories?select=\*



Create a category:

POST /rest/v1/categories



Example JSON:

{

&#x20; "name": "University"

}



Retrieve tasks with category names:

GET /rest/v1/tasks?select=\*,categories(name)



Filter tasks by category:

GET /rest/v1/tasks?category\_id=eq.1



Retrieve incomplete tasks:

GET /rest/v1/tasks?completed=eq.false



Update a task:

PATCH /rest/v1/tasks?id=eq.1



Example JSON:

{

&#x20; "completed": true,

&#x20; "category\_id": 2

}



6\. APPLICATION INFORMATION



The project includes application information containing:

\- studentId

\- applicationName

\- version



7\. TEAM COLLABORATION



Partner's contribution to this repository:



\[INSERT LINK TO MERGED PARTNER PULL REQUEST]



My contribution to my partner's repository:



\[INSERT LINK TO MY MERGED PULL REQUEST]



8\. PROJECT FILES



\- index.html – Main application page.

\- style.css – Application styling.

\- app.js – Application functionality and Supabase API communication.

\- config.json – Public Supabase configuration.

\- info.json – Application information.

\- database.sql – Database creation and configuration statements.

\- statistics.html – Task statistics page.

\- README.md – Project documentation.



9\. DEPLOYMENT



Application URL:



\[INSERT DEPLOYED GITHUB PAGES URL]



Statistics page:



\[INSERT DEPLOYED STATISTICS PAGE URL]



10\. CONCLUSION



The Advanced Task Manager demonstrates the use of relational databases, foreign keys, REST API communication, JavaScript application development and GitHub collaboration.



The application supports task management, category organisation, filtering and persistent data storage using Supabase.



