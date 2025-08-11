-- Drop existing tables if they exist (for clean setup)
DROP TABLE IF EXISTS payments, loans, customers, users, companies, roles CASCADE;

-- Create companies table
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create users table with roles (app_admin, company_admin, user)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    company_id INT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Enforce only one company_admin per company
CREATE UNIQUE INDEX unique_company_admin_per_company
ON users (company_id)
WHERE role = 'company_admin';

-- Create customers table (with address, guarantor name and address)
CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    company_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    address TEXT,
    guarantor_name VARCHAR(255),
    guarantor_phone VARCHAR(50),
    guarantor_address TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- Create loans table (with interest and duration)
CREATE TABLE loans (
    id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL,
    loan_amount NUMERIC(12,2) NOT NULL,
    interest_amount NUMERIC(12,2) NOT NULL,
    daily_repayment_amount NUMERIC(12,2) NOT NULL,
    number_of_days INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- Create payments table (with status and full payment flag)
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    loan_id INT NOT NULL,
    payment_date DATE NOT NULL,
    amount_paid NUMERIC(12,2) NOT NULL,
    paid_by_user_id INT,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'paid', -- 'paid', 'missed'
    is_full_payment BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    FOREIGN KEY (loan_id) REFERENCES loans(id) ON DELETE CASCADE,
    FOREIGN KEY (paid_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Add useful indexes
CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_customers_user_id ON customers(user_id);
CREATE INDEX idx_customers_company_id ON customers(company_id);
CREATE INDEX idx_loans_customer_id ON loans(customer_id);
CREATE INDEX idx_payments_loan_id ON payments(loan_id);
