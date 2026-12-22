# Brightpath Research Guide

# ResearchMind – Project Concept Document

## 1. Introduction

ResearchMind is an AI-powered web-based research assistant designed to automate the process of researching any given topic and generating a structured research report.

The platform uses multiple specialised AI agents that work together to search for information from the web, extract relevant content, generate research reports, and evaluate the quality of the generated reports.

ResearchMind aims to make research faster, easier, and more efficient by reducing the manual effort required for information gathering, reading, writing, and reviewing.

---

## 2. Problem Statement

Conducting research on a particular topic requires significant time and effort. Researchers and students often need to visit multiple websites, read lengthy articles, collect relevant information, and manually prepare structured research reports.

However, traditional research methods have several challenges:

- Manually searching multiple websites is time-consuming.
- Reading and extracting relevant information from lengthy articles requires considerable effort.
- Preparing a structured research report takes time.
- General-purpose AI chatbots may provide outdated or inaccurate information.
- Generated reports may contain incomplete information or factual errors.
- There is often no dedicated automated mechanism to review and evaluate the generated report.

Because of these challenges, students and researchers find it difficult to conduct research efficiently.

---

## 3. Proposed Solution

ResearchMind addresses these problems by providing an automated multi-agent AI research assistant.

Users simply enter a research topic, and the system automatically performs the research process using specialised AI components.

The system consists of four major components:

1. **Search Agent:** Searches the web for recent and relevant information using the Tavily API.
2. **Reader Agent:** Extracts and processes useful information from the retrieved websites using web scraping.
3. **Writer Chain:** Uses an LLM through LangChain to generate a structured research report based on the collected information.
4. **Critic Chain:** Reviews the generated report, evaluates its quality, and provides a score along with improvement suggestions.

All these components work together to provide a complete research workflow through a single web application.

---

## 4. Project Objectives

The main objectives of ResearchMind are:

- To automate the research process using AI.
- To retrieve recent information from multiple web sources.
- To extract relevant content from websites automatically.
- To generate structured research reports using Large Language Models.
- To evaluate generated reports through an AI-based review mechanism.
- To reduce the time and manual effort required for research.
- To provide an easy-to-use web interface for users.
- To maintain research history for future reference.

---

## 5. Target Audience

ResearchMind is designed for:

- College students
- Research scholars
- Academic researchers
- University faculty members
- Content researchers
- Technical writers
- Professionals working on research-based projects

---

## 6. Key Features

The main features of ResearchMind include:

1. Topic-based automated research.
2. Real-time web search using Tavily API.
3. Automatic extraction of website content.
4. Multiple specialised AI agents.
5. AI-powered research report generation.
6. Automated report evaluation and scoring.
7. Feedback andsuggestio improvement ns.
8. Structured research report presentation.
9. Research history management.
10. User-friendly web interface.
11. Live status of different research stages.
12. Secure user authentication.

---

## 7. How the System Works

The working process of ResearchMind is as follows:

1. User enters a research topic through the web interface.
2. The request is sent to the Node.js backend.
3. The Search Agent searches for relevant information using the Tavily API.
4. The Reader Agent extracts useful content from the retrieved web pages.
5. The collected information is passed to the Writer Chain.
6. The Writer Chain generates a structured research report using an LLM.
7. The Critic Chain reviews the generated report and provides a quality score and feedback.
8. The final research report is returned to the frontend.
9. The research report and its associated details are saved in MongoDB.
10. The user can view previous research reports through the dashboard.

---

## 8. Technical Architecture

ResearchMind will follow a MERN-based full-stack architecture with AI integration.

**Frontend:**

- React.js
- HTML5
- CSS3
- JavaScript
- Axios
- React Router

**Backend:**

- Node.js
- Express.js
- REST APIs
- LangChain.js
- Cheerio for web content extraction

**AI and External Services:**

- OpenAI API – Language model for report generation and evaluation.
- Tavily API – Real-time web search.
- LangChain.js – AI agent and chain orchestration.

**Database and Storage:**

- MongoDB – User information, research history, generated reports, and evaluation results.
- Mongoose – Database modelling and management.

**Development and Deployment:**

- Git and GitHub
- Postman
- Environment variables (.env)
- Cloud deployment platform

---

## 9. System Architecture and Modules

The system will be divided into the following modules:

**1. Authentication Module**

- User registration and login.
- Secure password handling.
- JWT-based authentication.

**2. Research Module**

- Accept research topics.
- Initiate the research pipeline.
- Manage the research process.

**3. Search Agent Module**

- Integrate Tavily API.
- Retrieve relevant and recent web sources.
- Store search results for further processing.

**4. Reader Agent Module**

- Extract webpage content.
- Clean and process extracted text.
- Prepare relevant information for report generation.

**5. Writer Module**

- Generate research reports.
- Organise information into structured sections.
- Use collected research content as context.

**6. Critic Module**

- Evaluate report quality.
- Identify missing or weak information.
- Generate scores and improvement feedback.

**7. Database Module**

- Store user details.
- Maintain research history.
- Store generated reports and critic evaluations.

---

## 10. Monetization Strategy

ResearchMind may generate revenue through:

- Free plan with limited research requests.
- Premium monthly subscriptions.
- Pay-per-report credits.
- Institutional and educational subscriptions.
- Advanced research features for professional users.

---

## 11. Competitive Advantage

ResearchMind aims to stand out through:

- Automated end-to-end research workflow.
- Multiple specialised AI components instead of relying on a single prompt.
- Integration of live web search.
- Automatic extraction of detailed webpage content.
- Dedicated AI-based report evaluation.
- Integration of research history and report management.
- Simple and user-friendly interface.

---

## 12. Data Privacy and Security

User privacy and data security will be considered throughout the development process.

The platform will:

- Use secure authentication mechanisms.
- Store passwords in hashed form.
- Keep API keys on the backend.
- Protect user-specific research history.
- Validate incoming API requests.
- Restrict access to authorised user data.
- Avoid permanently storing unnecessary scraped website content.

---

## 13. Future Scope

In future phases, ResearchMind may be enhanced with:

- PDF and DOCX report export.
- Automatic citation and reference generation.
- Fact-checking agent for verifying research claims.
- Integration with academic databases such as Semantic Scholar.
- RAG-based research using uploaded documents.
- Research paper summarisation.
- Advanced report refinement.
- LangGraph-based agent orchestration.
- Support for multiple LLM providers.
- Collaborative research workspace.

These features can be introduced after the core research workflow is implemented and tested.

---

## 14. Conclusion

ResearchMind aims to simplify and automate the research process through a multi-agent AI architecture.

By combining real-time web search, automated content extraction, AI-powered report generation, and report evaluation, the platform aims to reduce manual research effort and improve the efficiency of information gathering and report preparation.

The project will be developed using the MERN stack along with LangChain.js and external AI APIs, providing a scalable and user-friendly research assistant.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/03af8d68-2441-5861-ac53-5edd60c152b1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
