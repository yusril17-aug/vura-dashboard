# VURA - Modern Survey Analysis Dashboard 📊

VURA is a privacy-first, client-side web application designed to instantly transform raw survey data (CSV) into interactive, presentation-ready Bento Grid dashboards. Built with modern web technologies, VURA simplifies quantitative data analysis through dynamic variable mapping and automated visualizations.

## ✨ Key Features

*   **🔒 Privacy-First Client-Side Processing:** All CSV parsing and data calculations are done entirely in the browser using PapaParse. No sensitive survey data is ever sent to a server.
*   **🗂️ Dynamic Variable Grouping:** Flexibly map and group raw questionnaire columns (e.g., Likert scale responses) into specific metrics or dimensions without writing any code.
*   **🍱 Bento Grid Dashboard:** A highly visual, modern dashboard layout featuring summary metrics, interactive Radar Charts for dimension comparison, and Bar Charts for score distribution.
*   **📄 Presentation-Ready Export:** Instantly export your analysis dashboard as a PDF or high-resolution PNG for reports and presentations.
*   **🌙 Modern UI/UX:** Built with a minimalist SaaS aesthetic, featuring smooth Framer Motion animations and full Dark Mode support.

## 🛠️ Tech Stack

This project is built with a focus on performance, scalability, and modern developer experience:

*   **Framework:** [Next.js 14+](https://nextjs.org/) (App Router)
*   **Language:** [TypeScript](https://www.typescriptlang.org/)
*   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components:** [Shadcn/UI](https://ui.shadcn.com/)
*   **State Management:** [Zustand](https://docs.pmnd.rs/zustand/getting-started/introduction)
*   **Data Visualization:** [Tremor](https://www.tremor.so/) / Recharts
*   **Data Processing:** [PapaParse](https://www.papaparse.com/)
*   **Animations:** [Framer Motion](https://www.framer.com/motion/)
*   **Icons:** [Lucide React](https://lucide.dev/)

## 🚀 Use Cases

VURA is highly versatile and can be used across various analytical domains:
*   **Academic & Quantitative Research:** Ideal for evaluating structured methodologies like the Technology Acceptance Model (TAM) or System Usability Scale (SUS) by grouping variables (e.g., *Perceived Usefulness*, *Ease of Use*).
*   **Customer Experience:** Analyze CSAT (Customer Satisfaction) or NPS scores effortlessly.
*   **HR & Employee Feedback:** Process internal company surveys, 360-degree feedback, and workplace environment assessments.

## 💻 Getting Started

To run VURA locally on your machine, follow these steps:

### Prerequisites
Make sure you have Node.js and npm installed on your machine.

### Installation

1. Clone the repository:
   ```bash
   git clone [https://github.com/YOUR_GITHUB_USERNAME/vura-dashboard.git](https://github.com/YOUR_GITHUB_USERNAME/vura-dashboard.git)
