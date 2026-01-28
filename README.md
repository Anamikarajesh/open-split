# Open Split (SmartSplit)

<div align="center">
  <h3>💸 The Smartest Way to Split Expenses with Friends</h3>
  <p>A modern, full-stack expense splitting platform built with Next.js 16 and Supabase.</p>
</div>

---

![Dashboard Preview](public/readme-assets/dashboard.png)

## 🚀 Features

- **📊 Smart Dashboard**: Visual breakdown of your expenses and groups.
- **👥 Group Management**: Create groups, invite friends via link, and manage members.
- **💰 Expense Tracking**: Add expenses with category support, receipt uploads, and exact splits.
- **🔄 Debt Simplification**: Smart algorithms to minimize the number of transactions needed to settle up.
- **💬 Real-time Chat**: Discuss expenses and share GIFs directly in the group.
- **🔐 Secure Auth**: Google OAuth integration via Supabase.
- **📱 Responsive**: Beautiful glassmorphism UI that works on all devices.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: Tailwind CSS + Framer Motion
- **Backend**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Storage, Realtime)
- **Deployment**: Vercel (recommended)

## 📸 Gallery

<div align="center">
  <img src="public/readme-assets/dashboard.png" width="800" alt="Dashboard" />
</div>

<br />

| Feature Preview | Feature Preview |
|-----------------|-----------------|
| ![Login](public/readme-assets/login.png) | ![Group View](public/readme-assets/shot3.png) |
| ![Chat](public/readme-assets/shot4.png) | ![Add Expense](public/readme-assets/shot5.png) |
| ![Profile](public/readme-assets/shot6.png) | ![Analytics](public/readme-assets/shot7.png) |
| ![Mobile View](public/readme-assets/shot8.png) | ![Settle Up](public/readme-assets/shot9.png) |


## 🏃‍♂️ Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Anamikarajesh/open-split.git
   cd open-split
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## 🗄️ Database Schema

The project uses Supabase. Run the SQL scripts in `supabase/schema.sql` to set up your database tables and RLS policies.

- `profiles`: User data
- `groups`: Expense groups
- `expenses`: Expense records
- `settlements`: Payment tracking

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
