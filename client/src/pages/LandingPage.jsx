import React from "react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero Section */}
      <header className="bg-blue-700 text-white py-20 px-6 text-center">
        <h1 className="text-6xl font-extrabold mb-4">TalentHub</h1>
        <h2 className="text-3xl mb-6">Connect & Collaborate</h2>
        <p className="mb-8 max-w-3xl mx-auto text-lg leading-relaxed">
          Streamlined collaboration platform for freelancers and clients —
          from proposals to payments, with real-time chat, task tracking,
          file sharing, and mock invoice management.
        </p>
       <div className="flex justify-center gap-6">
          <Link
            to="/login?role=client"
            className="bg-white text-blue-700 font-bold px-8 py-3 rounded-lg shadow-lg hover:bg-blue-50 transition"
          >
            I'm a Client
          </Link>
          <Link
            to="/login?role=freelancer"
            className="bg-blue-900 text-white font-bold px-8 py-3 rounded-lg shadow-lg hover:bg-blue-800 transition"
          >
            I'm a Freelancer
          </Link>
        </div>
      </header>

      {/* Core Features */}
      <section className="bg-white py-16 px-6 text-center">
        <h3 className="text-4xl font-bold mb-12">Core Features</h3>
        <div className="max-w-6xl mx-auto grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            icon="🛠️"
            title="REST API"
            text="Manage users, projects, tasks, proposals, and mock invoices with robust APIs."
          />
          <FeatureCard
            icon="📁"
            title="File Upload"
            text="Clients upload briefs; freelancers upload deliverables and final invoices."
          />
          <FeatureCard
            icon="💬"
            title="Real-Time Collaboration"
            text="Project chat and live notifications keep everyone updated instantly."
          />
          <FeatureCard
            icon="👩‍💻👨‍💼"
            title="User Roles"
            text="Separate dashboards and tools for clients and freelancers."
          />
          <FeatureCard
            icon="📊"
            title="Kanban Task Boards"
            text="Organize and monitor project tasks visually from ‘todo’ to ‘done’."
          />
          <FeatureCard
            icon="💸"
            title="Mock Financial Workflow"
            text="Generate invoices and track payments with easy-to-use mock payment tools."
          />
        </div>
      </section>

      {/* How It Works Workflow */}
      <section className="bg-gray-100 py-16 px-6 text-center">
        <h3 className="text-4xl font-bold mb-10">How It Works</h3>
        <ol className="max-w-3xl mx-auto list-decimal list-inside space-y-6 text-left text-lg">
          <li>Clients post projects and upload detailed briefs and assets.</li>
          <li>Freelancers browse projects and submit custom proposals to bid.</li>
          <li>Accepted proposals move projects in-progress; tasks and communication begin.</li>
          <li>Freelancers upload deliverables; clients review and approve work.</li>
          <li>Mock invoices are generated and payment status tracked.</li>
          <li>Projects are completed with all collaboration data preserved.</li>
        </ol>
      </section>

      {/* Dashboards and Collaboration */}
      <section className="bg-white py-16 px-6 text-center">
        <h3 className="text-4xl font-bold mb-8">Your Personalized Dashboard</h3>
        <p className="mb-10 max-w-4xl mx-auto text-lg leading-relaxed">
          Access a role-specific dashboard with a clear overview of your active projects,
          proposals, tasks, and income stats as a freelancer or project posts and incoming
          bids as a client.
        </p>
        <img
          src="data:image/jpeg;base64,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"
          alt="Dashboard preview"
          className="mx-auto rounded-lg shadow-lg max-w-full h-auto"
        />
      </section>

      {/* Testimonials */}
      <section className="bg-gray-50 py-16 px-6 text-center">
        <h3 className="text-4xl font-bold mb-12">Loved by Freelancers & Clients</h3>
        <div className="max-w-5xl mx-auto grid gap-8 md:grid-cols-2">
          <Testimonial
            text="The smoothest project workflow I've experienced. Everything from task management to chatting is seamless."
            user="Ayesha, Freelance Designer"
          />
          <Testimonial
            text="Managing our freelancers is easier than ever—we love the project collaboration hub and invoice mockups."
            user="Ravi, Agency Owner"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-700 text-white text-center p-6">
        &copy; {new Date().getFullYear()} Connect & Collaborate. All rights reserved.
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, text }) {
  return (
    <div className="bg-blue-50 rounded-xl p-6 shadow-md flex flex-col items-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h4 className="font-semibold text-xl mb-2">{title}</h4>
      <p className="text-sm max-w-xs">{text}</p>
    </div>
  );
}

function Testimonial({ text, user }) {
  return (
    <div className="bg-white rounded-lg p-8 shadow-md text-left space-y-4">
      <p className="italic text-gray-700">“{text}”</p>
      <p className="font-bold text-gray-900 text-right">— {user}</p>
    </div>
  );
}
