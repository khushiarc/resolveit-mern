# KHUSHI HALIJOLE
# ResolveIT – Customer Support Ticket Management System

## 1. Project Overview

**ResolveIT** is a MERN-stack customer support ticket management application designed to help small businesses manage customer complaints, support requests, and service-related queries efficiently.

The application provides a centralized platform where customers can create and track support tickets, while support agents can manage requests, update ticket statuses, and communicate with customers through comments.

The project focuses on simplifying customer support workflows through an organized, role-based ticket management system.

## 2. Features and Functionality

### Authentication and Authorization

- Customer and agent registration and login.
- Secure password handling.
- JWT-based authentication.
- Role-based access control.
- Protected application routes.

### Customer Features

- Customer dashboard.
- Create support tickets.
- View submitted tickets.
- View individual ticket details.
- Edit and delete tickets.
- Add comments to support tickets.
- Track ticket status and updates.

### Agent Features

- Agent dashboard.
- View and manage support tickets.
- Access ticket details.
- Update ticket statuses.
- Communicate with customers through comments.

### Ticket Management

- Ticket categories:
  - Technical Support
  - Orders and Payments
  - Repairs and Maintenance
  - Appointments and Bookings
  - General Enquiries
  - Complaints and Feedback
- Ticket priorities: Low, Medium, High.
- Ticket statuses: Open, In Progress, Resolved, Closed.
- Input validation and error handling.

## 3. Technologies Used

| Category          | Technologies                |
| ----------------- | --------------------------- |
| Frontend          | React.js, Vite              |
| Backend           | Node.js, Express.js         |
| Database          | MongoDB, Mongoose           |
| Authentication    | JSON Web Tokens (JWT)       |
| API Communication | Axios, REST APIs            |
| Styling           | CSS                         |
| Development Tools | VS Code, Git, GitHub, Code0 |
| Frontend Hosting  | Vercel                      |
| Backend Hosting   | Render                      |

## 4. Application Architecture

ResolveIT follows a client-server architecture using the MERN stack.

### Architecture Overview

```text
             CUSTOMER / AGENT
                    |
                    v
          REACT FRONTEND (VITE)
                    |
              Axios Requests
                    |
                    v
          EXPRESS.JS REST API
                    |
          Authentication (JWT)
                    |
          Role-Based Authorization
                    |
                    v
            NODE.JS BACKEND
                    |
              MONGOOSE ODM
                    |
                    v
              MONGODB
```

### Main Components

**Frontend**

- React components and pages.
- Authentication context for managing user sessions.
- Axios service for API communication.
- Protected routes based on authentication.

**Backend**

- Express.js REST API.
- Controllers for authentication and ticket operations.
- Routes for API endpoints.
- Middleware for authentication and authorization.
- Mongoose models for database operations.

**Database**

- MongoDB stores user accounts, support tickets, and ticket comments.

## 5. Project Folder Structure

```text
resolveit/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── screenshots/
│   ├── login.png
│   ├── register.png
│   ├── customer-dashboard.png
│   ├── create-ticket.png
│   ├── ticket-details.png
|   ├── my-tickets.png
│   |── agent-dashboard.png
|   ├── agent-ticket-view.png
|   ├── assigned-agents.png
│
├── .gitignore
└── README.md
```

## 6. Installation and Setup

### Prerequisites

Install the following before running the application:

- Node.js and npm
- MongoDB Atlas account or a local MongoDB installation
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/khushiarc/resolveit-mern.git
cd resolveit-mern
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own MongoDB connection string and a secure JWT secret.

### Step 4: Start the Backend

```bash
npm start
```

The backend will run at:

`http://localhost:5000`

### Step 5: Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### Step 6: Configure Frontend Environment Variables

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 7: Start the Frontend

```bash
npm run dev
```

The frontend will be available at:

`http://localhost:5173`

## 7. Running the Application

1. Start the backend server.
2. Start the React frontend.
3. Open `http://localhost:5173` in your browser.
4. Register a customer account or log in using an existing account.
5. Customers can create and manage support tickets.
6. Agents can log in using an agent account to manage customer requests.

Both frontend and backend servers must be running for the application to function locally.

## 8. Application Screenshots

The following screenshots demonstrate the main application workflows.

### Login Page

![ResolveIT Login](./screenshots/login.png)

### Registration Page

![ResolveIT Registration](./screenshots/register.png)

### Customer Dashboard

![Customer Dashboard](./screenshots/customer-dashboard.png)

### Create Support Ticket

![Create Ticket](./screenshots/create-ticket.png)

### Ticket Details and Comments

![Ticket Details](./screenshots/ticket-details.png)

### My Tickets

![My Tickets](./screenshots/my-tickets.png)

### Agent Dashboard

![Agent Dashboard](./screenshots/agent-dashboard.png)

### Agent Tickets View

![Agent Tickets view](./screenshots/agent-ticket-view.png)

### Assigned Agents

![Assigned Agents](./screenshots/assigned-agents.png)

## 9. AI-Assisted Development Experience – Code0

Code0 was used as an AI-assisted development tool during the development of ResolveIT. It supported application understanding, component development, REST API implementation, database integration, debugging, and code organization.

The AI tool was used as a development assistant rather than a replacement for independent implementation review and testing.

### Development Activities Using Code0

#### Activity 1: Application Understanding and Project Architecture

**How Code0 helped:**

- Assisted in understanding the MERN stack project structure.
- Helped organize frontend and backend responsibilities.
- Supported planning of application components, routes, and data flow.
- Helped establish a structured implementation approach.

**Independent verification:**

- Reviewed the proposed folder structure and responsibilities.
- Verified that frontend and backend components were organized correctly.
- Checked that the application followed the intended client-server architecture.

**Final outcome:**

Established a maintainable project structure and a clear development roadmap for ResolveIT.

#### Activity 2: Authentication and API Development

**How Code0 helped:**

- Assisted with developing registration and login functionality.
- Helped implement JWT-based authentication.
- Supported the creation of protected routes and role-based authorization.
- Assisted with organizing authentication controllers and API routes.

**Independent verification:**

- Tested customer and agent registration and login.
- Verified JWT authentication.
- Checked access to protected routes and role-based restrictions.

**Final outcome:**

Implemented a working authentication system with customer and agent access.

#### Activity 3: Database Integration and Ticket Management

**How Code0 helped:**

- Assisted in developing Mongoose models for users and tickets.
- Helped structure ticket creation, retrieval, updating, and deletion APIs.
- Supported comment functionality and ticket status management.
- Assisted with connecting the backend application to MongoDB.

**Independent verification:**

- Verified successful MongoDB connection.
- Tested ticket creation and retrieval.
- Checked ticket updates, deletion, and comment functionality.
- Verified ticket workflows using customer and agent accounts.

**Final outcome:**

Implemented database-backed ticket management and customer-agent communication workflows.

#### Activity 4: Frontend Development, Debugging, and Refactoring

**How Code0 helped:**

- Assisted with developing React pages and reusable components.
- Supported integration of frontend components with backend APIs using Axios.
- Helped identify and resolve implementation issues.
- Assisted in separating Express application configuration from server startup logic.

**Independent verification:**

- Reviewed the generated and modified code.
- Tested frontend navigation and authentication workflows.
- Verified that the frontend communicated with the backend.
- Ran a production build to check frontend compilation.

**Final outcome:**

Improved frontend-backend integration, organized backend initialization, and prepared the application for deployment.

### Overall Experience with Code0

Using Code0 helped accelerate development, understand unfamiliar implementation details, identify errors, and improve code organization.

All suggested implementations were reviewed and tested as part of the development process. Independent verification helped ensure that the final application met its intended functional requirements.

## 10. Deployment Status

The application has been developed using the MERN stack. The frontend, backend, and MongoDB database integration are configured to run locally.

The application has not yet been fully deployed to a live production environment. However, the source code and setup instructions are available in this repository, allowing users to install and run the application locally.

Deployment platforms planned:

Frontend: Vercel

Backend: Render

Database: MongoDB Atlas

## 11. Future Improvements

- Email notifications for ticket updates.
- Advanced ticket filtering and search.
- Ticket assignment and workload management.
- Analytics and reporting dashboard.
- Improved automated test coverage.

## 12. Author - Khushi Halijole

**Project:** ResolveIT – Customer Support Ticket Management System

**Technology Stack:** MERN (MongoDB, Express.js, React.js, Node.js)

**GitHub Repository:**  
https://github.com/khushiarc/resolveit-mern

---

_Developed as part of the Frigga Cloud Software Developer Intern practical development assessment._
