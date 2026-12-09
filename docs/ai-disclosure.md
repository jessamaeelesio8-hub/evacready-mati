# AI Disclosure — EvacReady Mati

## Statement of AI Use

This project was developed with the assistance of **Amazon Q Developer**, an AI coding assistant built by Amazon Web Services.

---

## How AI Was Used

### Planning and Architecture
- Suggested the modular folder structure (components, services, pages, hooks, types)
- Recommended the 15-table normalized database schema
- Identified required RLS policies for each table

### Code Generation
- Generated boilerplate for React components, hooks, and TypeScript interfaces
- Scaffolded CRUD forms using React Hook Form and Zod validation
- Generated Supabase query functions in dataService.ts
- Generated SQL schema, triggers, functions, views, and RLS policies

### Debugging
- Identified TypeScript type errors from zodResolver with z.coerce
- Fixed verbatimModuleSyntax import issues
- Resolved Leaflet default icon path issues in Vite

### Documentation
- Assisted in drafting database design documentation
- Generated deployment guide structure

---

## What Was NOT Done by AI

- The academic requirements and project scope were defined by the course instructor
- Geographic data (barangay names) was verified against PSA/DILG official lists
- All demo data is clearly labeled as demonstration-only
- The student is responsible for understanding, explaining, and defending all code during oral examination

---

## Important Note for Academic Integrity

The use of AI tools for code assistance is disclosed here in full compliance with academic honesty requirements. The student must be able to explain every component, SQL statement, and architectural decision during the oral defense.

AI-generated code does not replace understanding — it accelerates implementation. The student is expected to:
1. Read and understand every file in this project
2. Be able to explain the purpose of each database table and constraint
3. Demonstrate understanding of RLS policies and why they are necessary
4. Explain the trigger functions and their security implications
