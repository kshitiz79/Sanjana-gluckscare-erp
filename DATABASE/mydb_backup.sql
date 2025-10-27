--
-- PostgreSQL database dump
--

-- Dumped from database version 15.14 (Homebrew)
-- Dumped by pg_dump version 17.5

-- Started on 2025-10-04 10:42:03 IST

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 2 (class 3079 OID 21008)
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- TOC entry 4533 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- TOC entry 1034 (class 1247 OID 22762)
-- Name: enum_attendance_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_attendance_status AS ENUM (
    'present',
    'absent',
    'half_day',
    'late',
    'on_leave',
    'punched_in',
    'punched_out'
);


ALTER TYPE public.enum_attendance_status OWNER TO postgres;

--
-- TOC entry 1055 (class 1247 OID 22842)
-- Name: enum_expenses_category; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_expenses_category AS ENUM (
    'travel',
    'daily'
);


ALTER TYPE public.enum_expenses_category OWNER TO postgres;

--
-- TOC entry 1061 (class 1247 OID 22856)
-- Name: enum_expenses_daily_allowance_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_expenses_daily_allowance_type AS ENUM (
    'headoffice',
    'outside'
);


ALTER TYPE public.enum_expenses_daily_allowance_type OWNER TO postgres;

--
-- TOC entry 1058 (class 1247 OID 22848)
-- Name: enum_expenses_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_expenses_status AS ENUM (
    'pending',
    'approved',
    'rejected'
);


ALTER TYPE public.enum_expenses_status OWNER TO postgres;

--
-- TOC entry 1052 (class 1247 OID 22834)
-- Name: enum_holidays_recurring_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_holidays_recurring_type AS ENUM (
    'Yearly',
    'Monthly',
    'Weekly'
);


ALTER TYPE public.enum_holidays_recurring_type OWNER TO postgres;

--
-- TOC entry 1049 (class 1247 OID 22822)
-- Name: enum_holidays_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_holidays_type AS ENUM (
    'National',
    'Regional',
    'Religious',
    'Company',
    'Optional'
);


ALTER TYPE public.enum_holidays_type OWNER TO postgres;

--
-- TOC entry 1040 (class 1247 OID 22790)
-- Name: enum_leaves_half_day_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_leaves_half_day_type AS ENUM (
    'First Half',
    'Second Half'
);


ALTER TYPE public.enum_leaves_half_day_type OWNER TO postgres;

--
-- TOC entry 1037 (class 1247 OID 22778)
-- Name: enum_leaves_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_leaves_status AS ENUM (
    'Pending',
    'Approved',
    'Rejected',
    'Cancelled',
    'Withdrawn'
);


ALTER TYPE public.enum_leaves_status OWNER TO postgres;

--
-- TOC entry 1043 (class 1247 OID 22797)
-- Name: enum_stockists_nature_of_business; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_stockists_nature_of_business AS ENUM (
    'Proprietorship',
    'Partnership',
    'Private Ltd.',
    'Public Ltd.'
);


ALTER TYPE public.enum_stockists_nature_of_business OWNER TO postgres;

--
-- TOC entry 1070 (class 1247 OID 22915)
-- Name: enum_stop_events_stop_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_stop_events_stop_type AS ENUM (
    'break',
    'visit',
    'meeting',
    'lunch',
    'other'
);


ALTER TYPE public.enum_stop_events_stop_type OWNER TO postgres;

--
-- TOC entry 1064 (class 1247 OID 22865)
-- Name: enum_versions_update_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_versions_update_type AS ENUM (
    'none',
    'optional',
    'recommended',
    'critical'
);


ALTER TYPE public.enum_versions_update_type OWNER TO postgres;

--
-- TOC entry 1046 (class 1247 OID 22808)
-- Name: enum_visits_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_visits_status AS ENUM (
    'draft',
    'submitted',
    'approved',
    'rejected'
);


ALTER TYPE public.enum_visits_status OWNER TO postgres;

--
-- TOC entry 273 (class 1255 OID 22103)
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: postgres
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


ALTER FUNCTION public.update_updated_at_column() OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 261 (class 1259 OID 22891)
-- Name: app_version_configs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.app_version_configs (
    id uuid NOT NULL,
    latest_version character varying(20) DEFAULT '1.0.0'::character varying NOT NULL,
    release_notes text,
    force_update boolean DEFAULT false,
    minimum_required_version character varying(20),
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


ALTER TABLE public.app_version_configs OWNER TO postgres;

--
-- TOC entry 226 (class 1259 OID 21249)
-- Name: attendance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.attendance (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    date date NOT NULL,
    punch_sessions jsonb DEFAULT '[]'::jsonb NOT NULL,
    current_session integer DEFAULT '-1'::integer,
    auto_breaks jsonb DEFAULT '[]'::jsonb,
    total_working_minutes integer DEFAULT 0,
    total_break_minutes integer DEFAULT 0,
    status character varying(20) DEFAULT 'absent'::character varying,
    is_late boolean DEFAULT false,
    late_by_minutes integer DEFAULT 0,
    first_punch_in timestamp with time zone,
    last_punch_out timestamp with time zone,
    expected_punch_in timestamp with time zone,
    expected_punch_out timestamp with time zone,
    shift_id uuid,
    overtime_minutes integer DEFAULT 0,
    notes text,
    admin_remarks text,
    is_approved boolean DEFAULT true,
    approved_by uuid,
    approved_at timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT attendance_status_check CHECK (((status)::text = ANY ((ARRAY['present'::character varying, 'absent'::character varying, 'half_day'::character varying, 'late'::character varying, 'on_leave'::character varying, 'punched_in'::character varying, 'punched_out'::character varying])::text[])))
);


ALTER TABLE public.attendance OWNER TO postgres;

--
-- TOC entry 4534 (class 0 OID 0)
-- Dependencies: 226
-- Name: TABLE attendance; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.attendance IS 'Daily attendance records with multiple punch sessions support';


--
-- TOC entry 221 (class 1259 OID 21099)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    employee_code character varying(100) NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    mobile_number character varying(20) NOT NULL,
    gender character varying(10) NOT NULL,
    role character varying(50) NOT NULL,
    head_office_id uuid,
    branch_id uuid,
    department_id uuid,
    designation_id uuid,
    employment_type_id uuid,
    state_id uuid,
    salary_type character varying(20) DEFAULT 'Monthly'::character varying,
    salary_amount numeric(12,2),
    address text,
    date_of_birth date,
    date_of_joining date,
    bank_details jsonb,
    legal_documents jsonb,
    emergency_contact jsonb,
    reference jsonb,
    is_active boolean DEFAULT true,
    otp character varying(10),
    otp_expire timestamp with time zone,
    email_verified boolean DEFAULT false,
    email_verified_at timestamp with time zone,
    pin character varying(10),
    pin_expire timestamp with time zone,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_gender_check CHECK (((gender)::text = ANY ((ARRAY['Male'::character varying, 'Female'::character varying])::text[]))),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['Super Admin'::character varying, 'Admin'::character varying, 'Opps Team'::character varying, 'National Head'::character varying, 'State Head'::character varying, 'Zonal Manager'::character varying, 'Area Manager'::character varying, 'Manager'::character varying, 'User'::character varying])::text[]))),
    CONSTRAINT users_salary_type_check CHECK (((salary_type)::text = ANY ((ARRAY['Monthly'::character varying, 'Yearly'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 4535 (class 0 OID 0)
-- Dependencies: 221
-- Name: TABLE users; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.users IS 'Main user/employee table with all user information and relationships';


--
-- TOC entry 259 (class 1259 OID 22125)
-- Name: attendance_summary; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.attendance_summary AS
 SELECT a.id,
    u.name AS user_name,
    u.employee_code,
    a.date,
    a.status,
    a.total_working_minutes,
    round(((a.total_working_minutes)::numeric / 60.0), 2) AS working_hours,
    a.is_late,
    a.late_by_minutes,
    a.overtime_minutes
   FROM (public.attendance a
     JOIN public.users u ON ((a.user_id = u.id)));


ALTER VIEW public.attendance_summary OWNER TO postgres;

--
-- TOC entry 217 (class 1259 OID 21047)
-- Name: branches; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.branches (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    is_active boolean DEFAULT true,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.branches OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 21453)
-- Name: chemist_annual_turnover; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chemist_annual_turnover (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    chemist_id uuid NOT NULL,
    year integer NOT NULL,
    amount numeric(15,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.chemist_annual_turnover OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 21603)
-- Name: chemist_visits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chemist_visits (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    chemist_id uuid NOT NULL,
    user_id uuid NOT NULL,
    date date NOT NULL,
    notes text NOT NULL,
    confirmed boolean DEFAULT false,
    latitude numeric(10,8),
    longitude numeric(11,8),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.chemist_visits OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 21434)
-- Name: chemists; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chemists (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    firm_name character varying(255) NOT NULL,
    contact_person_name character varying(255) NOT NULL,
    designation character varying(255),
    mobile_no character varying(20) NOT NULL,
    email_id character varying(255),
    drug_license_number character varying(100),
    gst_no character varying(20),
    address text NOT NULL,
    latitude numeric(10,8),
    longitude numeric(11,8),
    years_in_business integer,
    head_office_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.chemists OWNER TO postgres;

--
-- TOC entry 218 (class 1259 OID 21060)
-- Name: departments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.departments (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    is_active boolean DEFAULT true,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.departments OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 21073)
-- Name: designations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.designations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.designations OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 21414)
-- Name: doctor_visit_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctor_visit_history (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    doctor_id uuid NOT NULL,
    date timestamp with time zone NOT NULL,
    notes text,
    confirmed boolean DEFAULT false,
    sales_rep_id uuid,
    user_name character varying(255),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.doctor_visit_history OWNER TO postgres;

--
-- TOC entry 240 (class 1259 OID 21577)
-- Name: doctor_visits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctor_visits (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    doctor_id uuid NOT NULL,
    user_id uuid NOT NULL,
    date date NOT NULL,
    notes text,
    latitude numeric(10,8),
    longitude numeric(11,8),
    confirmed boolean DEFAULT false,
    remark text,
    product_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.doctor_visits OWNER TO postgres;

--
-- TOC entry 230 (class 1259 OID 21399)
-- Name: doctors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.doctors (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    specialization character varying(255),
    location character varying(255),
    latitude numeric(10,8),
    longitude numeric(11,8),
    email character varying(255),
    phone character varying(20),
    registration_number character varying(100),
    years_of_experience integer,
    date_of_birth date,
    gender character varying(10),
    anniversary date,
    head_office_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.doctors OWNER TO postgres;

--
-- TOC entry 4536 (class 0 OID 0)
-- Dependencies: 230
-- Name: TABLE doctors; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.doctors IS 'Doctor/client information for sales visits';


--
-- TOC entry 220 (class 1259 OID 21086)
-- Name: employment_types; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employment_types (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(50) NOT NULL,
    is_active boolean DEFAULT true,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.employment_types OWNER TO postgres;

--
-- TOC entry 250 (class 1259 OID 21831)
-- Name: expense_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.expense_settings (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    rate_per_km numeric(6,2) DEFAULT 2.40,
    head_office_amount numeric(8,2) DEFAULT 150,
    outside_head_office_amount numeric(8,2) DEFAULT 175,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT expense_settings_head_office_amount_check CHECK ((head_office_amount >= (0)::numeric)),
    CONSTRAINT expense_settings_outside_head_office_amount_check CHECK ((outside_head_office_amount >= (0)::numeric)),
    CONSTRAINT expense_settings_rate_per_km_check CHECK ((rate_per_km >= (0)::numeric))
);


ALTER TABLE public.expense_settings OWNER TO postgres;

--
-- TOC entry 251 (class 1259 OID 21845)
-- Name: expenses; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.expenses (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    user_name character varying(255) NOT NULL,
    category character varying(20) NOT NULL,
    description text,
    bill character varying(500),
    status character varying(20) DEFAULT 'pending'::character varying,
    date date DEFAULT CURRENT_DATE,
    travel_details jsonb DEFAULT '[]'::jsonb,
    rate_per_km numeric(6,2) DEFAULT 2.40,
    total_distance_km numeric(8,2) DEFAULT 0,
    daily_allowance_type character varying(20),
    amount numeric(10,2) NOT NULL,
    edit_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT expenses_category_check CHECK (((category)::text = ANY ((ARRAY['travel'::character varying, 'daily'::character varying])::text[]))),
    CONSTRAINT expenses_daily_allowance_type_check CHECK (((daily_allowance_type)::text = ANY ((ARRAY['headoffice'::character varying, 'outside'::character varying])::text[]))),
    CONSTRAINT expenses_status_check CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying])::text[])))
);


ALTER TABLE public.expenses OWNER TO postgres;

--
-- TOC entry 4537 (class 0 OID 0)
-- Dependencies: 251
-- Name: TABLE expenses; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.expenses IS 'Employee expense claims and reimbursements';


--
-- TOC entry 216 (class 1259 OID 21033)
-- Name: head_offices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.head_offices (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    state_id uuid,
    pincode character varying(10),
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.head_offices OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 21371)
-- Name: holidays; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.holidays (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    date date NOT NULL,
    type character varying(20) NOT NULL,
    description text,
    is_recurring boolean DEFAULT false,
    recurring_type character varying(20),
    applicable_states uuid[] DEFAULT '{}'::uuid[],
    applicable_roles text[] DEFAULT '{}'::text[],
    is_optional boolean DEFAULT false,
    max_optional_takers integer,
    is_active boolean DEFAULT true,
    color character varying(7) DEFAULT '#EF4444'::character varying,
    created_by uuid NOT NULL,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT holidays_recurring_type_check CHECK (((recurring_type)::text = ANY ((ARRAY['Yearly'::character varying, 'Monthly'::character varying, 'Weekly'::character varying])::text[]))),
    CONSTRAINT holidays_type_check CHECK (((type)::text = ANY ((ARRAY['National'::character varying, 'Regional'::character varying, 'Religious'::character varying, 'Company'::character varying, 'Optional'::character varying])::text[])))
);


ALTER TABLE public.holidays OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 21297)
-- Name: leave_types; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leave_types (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(10) NOT NULL,
    description text,
    max_days_per_year integer NOT NULL,
    max_consecutive_days integer,
    carry_forward boolean DEFAULT false,
    carry_forward_limit integer DEFAULT 0,
    encashable boolean DEFAULT false,
    requires_documents boolean DEFAULT false,
    document_types text[],
    applicable_for text[] DEFAULT ARRAY['All'::text],
    minimum_service_months integer DEFAULT 0,
    advance_application integer DEFAULT 0,
    is_active boolean DEFAULT true,
    color character varying(7) DEFAULT '#3B82F6'::character varying,
    created_by uuid NOT NULL,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.leave_types OWNER TO postgres;

--
-- TOC entry 228 (class 1259 OID 21330)
-- Name: leaves; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leaves (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    employee_id uuid NOT NULL,
    leave_type_id uuid NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    total_days numeric(3,1) NOT NULL,
    reason text NOT NULL,
    status character varying(20) DEFAULT 'Pending'::character varying,
    applied_date timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    approval_flow jsonb DEFAULT '[]'::jsonb,
    current_approval_level integer DEFAULT 1,
    final_approval_date timestamp with time zone,
    rejection_reason text,
    documents jsonb DEFAULT '[]'::jsonb,
    emergency_contact jsonb,
    handover_notes text,
    is_half_day boolean DEFAULT false,
    half_day_type character varying(20),
    compensatory_off_date date,
    actual_return_date date,
    extended_days integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT leaves_half_day_type_check CHECK (((half_day_type)::text = ANY ((ARRAY['First Half'::character varying, 'Second Half'::character varying])::text[]))),
    CONSTRAINT leaves_status_check CHECK (((status)::text = ANY ((ARRAY['Pending'::character varying, 'Approved'::character varying, 'Rejected'::character varying, 'Cancelled'::character varying, 'Withdrawn'::character varying])::text[]))),
    CONSTRAINT leaves_total_days_check CHECK ((total_days >= 0.5))
);


ALTER TABLE public.leaves OWNER TO postgres;

--
-- TOC entry 4538 (class 0 OID 0)
-- Dependencies: 228
-- Name: TABLE leaves; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.leaves IS 'Leave applications with approval workflow';


--
-- TOC entry 260 (class 1259 OID 22130)
-- Name: leave_balance; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.leave_balance AS
 SELECT u.id AS user_id,
    u.name AS user_name,
    u.employee_code,
    lt.name AS leave_type,
    lt.max_days_per_year AS allocated,
    COALESCE(sum(
        CASE
            WHEN ((l.status)::text = 'Approved'::text) THEN l.total_days
            ELSE (0)::numeric
        END), (0)::numeric) AS used,
    ((lt.max_days_per_year)::numeric - COALESCE(sum(
        CASE
            WHEN ((l.status)::text = 'Approved'::text) THEN l.total_days
            ELSE (0)::numeric
        END), (0)::numeric)) AS balance
   FROM ((public.users u
     CROSS JOIN public.leave_types lt)
     LEFT JOIN public.leaves l ON (((u.id = l.employee_id) AND (l.leave_type_id = lt.id) AND (EXTRACT(year FROM l.start_date) = EXTRACT(year FROM CURRENT_DATE)))))
  WHERE ((u.is_active = true) AND (lt.is_active = true))
  GROUP BY u.id, u.name, u.employee_code, lt.id, lt.name, lt.max_days_per_year;


ALTER VIEW public.leave_balance OWNER TO postgres;

--
-- TOC entry 262 (class 1259 OID 22927)
-- Name: location_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.location_events (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    event_type character varying(255) NOT NULL,
    latitude numeric(10,8),
    longitude numeric(11,8),
    "timestamp" timestamp with time zone NOT NULL,
    metadata jsonb,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL
);


ALTER TABLE public.location_events OWNER TO postgres;

--
-- TOC entry 248 (class 1259 OID 21741)
-- Name: location_history; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.location_history (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone NOT NULL,
    distance double precision DEFAULT 0,
    duration integer DEFAULT 0,
    polyline text,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.location_history OWNER TO postgres;

--
-- TOC entry 247 (class 1259 OID 21722)
-- Name: locations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.locations (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    latitude numeric(10,8) NOT NULL,
    longitude numeric(11,8) NOT NULL,
    "timestamp" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    accuracy numeric(6,2),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.locations OWNER TO postgres;

--
-- TOC entry 4539 (class 0 OID 0)
-- Dependencies: 247
-- Name: TABLE locations; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.locations IS 'GPS location tracking data';


--
-- TOC entry 254 (class 1259 OID 21945)
-- Name: notification_recipients; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notification_recipients (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    notification_id uuid NOT NULL,
    user_id uuid NOT NULL,
    is_read boolean DEFAULT false,
    read_at timestamp with time zone,
    permanently_dismissed boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.notification_recipients OWNER TO postgres;

--
-- TOC entry 253 (class 1259 OID 21929)
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    title character varying(255) NOT NULL,
    body text NOT NULL,
    sender_id uuid NOT NULL,
    is_broadcast boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 21561)
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    user_name character varying(255) NOT NULL,
    doctor_name character varying(255) NOT NULL,
    product_name character varying(255) NOT NULL,
    quantity integer NOT NULL,
    note text,
    date_time timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- TOC entry 252 (class 1259 OID 21869)
-- Name: payroll_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payroll_settings (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    full_day_hours numeric(4,2) DEFAULT 11.00 NOT NULL,
    half_day_hours numeric(4,2) DEFAULT 4.00 NOT NULL,
    working_days_per_month integer DEFAULT 26 NOT NULL,
    full_day_deduction numeric(5,2) DEFAULT 0 NOT NULL,
    half_day_deduction numeric(5,2) DEFAULT 50 NOT NULL,
    absent_deduction numeric(5,2) DEFAULT 100 NOT NULL,
    leave_deduction numeric(5,2) DEFAULT 0 NOT NULL,
    overtime_rate numeric(4,2) DEFAULT 1.50 NOT NULL,
    hra numeric(5,2) DEFAULT 40,
    da numeric(5,2) DEFAULT 12,
    pf numeric(5,2) DEFAULT 12,
    esi numeric(5,2) DEFAULT 0.75,
    late_coming_deduction numeric(5,2) DEFAULT 10,
    enable_overtime boolean DEFAULT true,
    enable_hra boolean DEFAULT true,
    enable_da boolean DEFAULT true,
    enable_pf boolean DEFAULT true,
    enable_esi boolean DEFAULT true,
    enable_half_day_deduction boolean DEFAULT true,
    enable_absent_deduction boolean DEFAULT true,
    enable_leave_deduction boolean DEFAULT false,
    enable_late_coming_deduction boolean DEFAULT true,
    shift_id uuid,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT payroll_settings_absent_deduction_check CHECK (((absent_deduction >= (0)::numeric) AND (absent_deduction <= (100)::numeric))),
    CONSTRAINT payroll_settings_da_check CHECK (((da >= (0)::numeric) AND (da <= (100)::numeric))),
    CONSTRAINT payroll_settings_esi_check CHECK (((esi >= (0)::numeric) AND (esi <= (5)::numeric))),
    CONSTRAINT payroll_settings_full_day_deduction_check CHECK (((full_day_deduction >= (0)::numeric) AND (full_day_deduction <= (100)::numeric))),
    CONSTRAINT payroll_settings_full_day_hours_check CHECK (((full_day_hours >= (1)::numeric) AND (full_day_hours <= (24)::numeric))),
    CONSTRAINT payroll_settings_half_day_deduction_check CHECK (((half_day_deduction >= (0)::numeric) AND (half_day_deduction <= (100)::numeric))),
    CONSTRAINT payroll_settings_half_day_hours_check CHECK (((half_day_hours >= (1)::numeric) AND (half_day_hours <= (12)::numeric))),
    CONSTRAINT payroll_settings_hra_check CHECK (((hra >= (0)::numeric) AND (hra <= (100)::numeric))),
    CONSTRAINT payroll_settings_late_coming_deduction_check CHECK (((late_coming_deduction >= (0)::numeric) AND (late_coming_deduction <= (100)::numeric))),
    CONSTRAINT payroll_settings_leave_deduction_check CHECK (((leave_deduction >= (0)::numeric) AND (leave_deduction <= (100)::numeric))),
    CONSTRAINT payroll_settings_overtime_rate_check CHECK (((overtime_rate >= (1)::numeric) AND (overtime_rate <= (3)::numeric))),
    CONSTRAINT payroll_settings_pf_check CHECK (((pf >= (0)::numeric) AND (pf <= (20)::numeric))),
    CONSTRAINT payroll_settings_working_days_per_month_check CHECK (((working_days_per_month >= 20) AND (working_days_per_month <= 31)))
);


ALTER TABLE public.payroll_settings OWNER TO postgres;

--
-- TOC entry 257 (class 1259 OID 22018)
-- Name: pdf_files; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pdf_files (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    file_url character varying(500) NOT NULL,
    file_key character varying(255) NOT NULL,
    type character varying(20) DEFAULT 'pdf'::character varying NOT NULL,
    uploaded_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pdf_files_type_check CHECK (((type)::text = ANY ((ARRAY['pdf'::character varying, 'brochure'::character varying])::text[])))
);


ALTER TABLE public.pdf_files OWNER TO postgres;

--
-- TOC entry 236 (class 1259 OID 21499)
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    salt character varying(255),
    description text,
    dosage character varying(100),
    image character varying(500),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.products OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 21509)
-- Name: sales_activities; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sales_activities (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    doctor_name character varying(255) NOT NULL,
    sales_rep character varying(255) NOT NULL,
    call_notes text NOT NULL,
    user_id uuid NOT NULL,
    user_name character varying(255) NOT NULL,
    date_time timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.sales_activities OWNER TO postgres;

--
-- TOC entry 4540 (class 0 OID 0)
-- Dependencies: 237
-- Name: TABLE sales_activities; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON TABLE public.sales_activities IS 'Sales call records and activities';


--
-- TOC entry 238 (class 1259 OID 21525)
-- Name: sales_targets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.sales_targets (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    target_amount numeric(15,2) NOT NULL,
    target_month integer NOT NULL,
    target_year integer NOT NULL,
    completion_deadline date NOT NULL,
    status character varying(20) DEFAULT 'Active'::character varying,
    achieved_amount numeric(15,2) DEFAULT 0,
    achievement_percentage integer DEFAULT 0,
    notes text,
    created_by uuid NOT NULL,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT sales_targets_achieved_amount_check CHECK ((achieved_amount >= (0)::numeric)),
    CONSTRAINT sales_targets_achievement_percentage_check CHECK ((achievement_percentage >= 0)),
    CONSTRAINT sales_targets_status_check CHECK (((status)::text = ANY ((ARRAY['Active'::character varying, 'Completed'::character varying, 'Overdue'::character varying, 'Cancelled'::character varying])::text[]))),
    CONSTRAINT sales_targets_target_amount_check CHECK ((target_amount >= (0)::numeric)),
    CONSTRAINT sales_targets_target_month_check CHECK (((target_month >= 1) AND (target_month <= 12))),
    CONSTRAINT sales_targets_target_year_check CHECK ((target_year >= 2020))
);


ALTER TABLE public.sales_targets OWNER TO postgres;

--
-- TOC entry 224 (class 1259 OID 21199)
-- Name: shifts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.shifts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    start_time time without time zone NOT NULL,
    end_time time without time zone NOT NULL,
    work_days text[] NOT NULL,
    break_duration integer DEFAULT 60,
    grace_period integer DEFAULT 15,
    minimum_hours numeric(4,2) DEFAULT 8.00,
    half_day_threshold numeric(4,2) DEFAULT 4.00,
    overtime_enabled boolean DEFAULT true,
    overtime_threshold numeric(4,2) DEFAULT 8.00,
    location_restricted boolean DEFAULT false,
    allowed_locations jsonb,
    is_active boolean DEFAULT true,
    auto_assign_new_users boolean DEFAULT false,
    auto_assign_departments text[],
    auto_assign_roles text[],
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.shifts OWNER TO postgres;

--
-- TOC entry 215 (class 1259 OID 21019)
-- Name: states; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.states (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying(255) NOT NULL,
    code character varying(3) NOT NULL,
    country character varying(100) DEFAULT 'India'::character varying,
    is_active boolean DEFAULT true,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.states OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 21485)
-- Name: stockist_annual_turnover; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stockist_annual_turnover (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    stockist_id uuid NOT NULL,
    year integer NOT NULL,
    amount numeric(15,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.stockist_annual_turnover OWNER TO postgres;

--
-- TOC entry 242 (class 1259 OID 21624)
-- Name: stockist_visits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stockist_visits (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    stockist_id uuid NOT NULL,
    user_id uuid NOT NULL,
    date date NOT NULL,
    notes text NOT NULL,
    confirmed boolean DEFAULT false,
    latitude numeric(10,8),
    longitude numeric(11,8),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.stockist_visits OWNER TO postgres;

--
-- TOC entry 234 (class 1259 OID 21467)
-- Name: stockists; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stockists (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    firm_name character varying(255) NOT NULL,
    registered_business_name character varying(255) NOT NULL,
    nature_of_business character varying(50) NOT NULL,
    gst_number character varying(20),
    drug_license_number character varying(100),
    pan_number character varying(20),
    registered_office_address text NOT NULL,
    latitude numeric(10,8),
    longitude numeric(11,8),
    contact_person character varying(255) NOT NULL,
    designation character varying(255),
    mobile_number character varying(20),
    email_address character varying(255),
    website character varying(255),
    years_in_business integer NOT NULL,
    areas_of_operation text[],
    current_pharma_distributorships text[],
    warehouse_facility boolean DEFAULT false,
    storage_facility_size integer,
    cold_storage_available boolean DEFAULT false,
    number_of_sales_representatives integer,
    bank_details jsonb,
    head_office_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT stockists_nature_of_business_check CHECK (((nature_of_business)::text = ANY ((ARRAY['Proprietorship'::character varying, 'Partnership'::character varying, 'Private Ltd.'::character varying, 'Public Ltd.'::character varying])::text[])))
);


ALTER TABLE public.stockists OWNER TO postgres;

--
-- TOC entry 249 (class 1259 OID 21758)
-- Name: stop_events; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stop_events (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone,
    duration integer DEFAULT 0,
    stop_type character varying(20) DEFAULT 'other'::character varying,
    is_active boolean DEFAULT true,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    latitude numeric(10,8) NOT NULL,
    longitude numeric(11,8) NOT NULL,
    CONSTRAINT stop_events_stop_type_check CHECK (((stop_type)::text = ANY ((ARRAY['break'::character varying, 'visit'::character varying, 'meeting'::character varying, 'lunch'::character varying, 'other'::character varying])::text[])))
);


ALTER TABLE public.stop_events OWNER TO postgres;

--
-- TOC entry 255 (class 1259 OID 21966)
-- Name: tickets; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.tickets (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    title character varying(255) NOT NULL,
    description text NOT NULL,
    image character varying(500),
    user_id uuid,
    user_name character varying(255),
    status character varying(20) DEFAULT 'IN PROGRESS'::character varying,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT tickets_status_check CHECK (((status)::text = ANY ((ARRAY['IN PROGRESS'::character varying, 'RESOLVED'::character varying, 'REJECTED'::character varying, 'CLOSED'::character varying])::text[])))
);


ALTER TABLE public.tickets OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 21159)
-- Name: user_head_offices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_head_offices (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    head_office_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.user_head_offices OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 21178)
-- Name: user_managers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_managers (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    manager_id uuid NOT NULL,
    manager_type character varying(50) DEFAULT 'manager'::character varying,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT user_managers_manager_type_check CHECK (((manager_type)::text = ANY ((ARRAY['manager'::character varying, 'area_manager'::character varying])::text[])))
);


ALTER TABLE public.user_managers OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 21230)
-- Name: user_shifts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.user_shifts (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    shift_id uuid NOT NULL,
    assigned_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.user_shifts OWNER TO postgres;

--
-- TOC entry 258 (class 1259 OID 22120)
-- Name: user_summary; Type: VIEW; Schema: public; Owner: postgres
--

CREATE VIEW public.user_summary AS
 SELECT u.id,
    u.employee_code,
    u.name,
    u.email,
    u.role,
    ho.name AS head_office_name,
    s.name AS state_name,
    d.name AS designation_name,
    u.is_active,
    u.created_at
   FROM (((public.users u
     LEFT JOIN public.head_offices ho ON ((u.head_office_id = ho.id)))
     LEFT JOIN public.states s ON ((u.state_id = s.id)))
     LEFT JOIN public.designations d ON ((u.designation_id = d.id)));


ALTER VIEW public.user_summary OWNER TO postgres;

--
-- TOC entry 256 (class 1259 OID 21983)
-- Name: versions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.versions (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    current_version character varying(20) NOT NULL,
    play_store_version character varying(20) NOT NULL,
    user_id uuid NOT NULL,
    device_info jsonb,
    build_number character varying(50),
    update_required boolean DEFAULT false,
    update_type character varying(20) DEFAULT 'none'::character varying,
    version_check_date timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    last_check_date timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    check_count integer DEFAULT 1,
    last_update_prompt_date timestamp with time zone,
    update_skipped boolean DEFAULT false,
    release_notes text,
    minimum_required_version character varying(20),
    force_update boolean DEFAULT false,
    created_by uuid,
    updated_by uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT versions_update_type_check CHECK (((update_type)::text = ANY ((ARRAY['none'::character varying, 'optional'::character varying, 'recommended'::character varying, 'critical'::character varying])::text[])))
);


ALTER TABLE public.versions OWNER TO postgres;

--
-- TOC entry 245 (class 1259 OID 21686)
-- Name: visit_products_agreed; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.visit_products_agreed (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    visit_id uuid NOT NULL,
    product_id uuid NOT NULL
);


ALTER TABLE public.visit_products_agreed OWNER TO postgres;

--
-- TOC entry 246 (class 1259 OID 21704)
-- Name: visit_products_not_agreed; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.visit_products_not_agreed (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    visit_id uuid NOT NULL,
    product_id uuid NOT NULL
);


ALTER TABLE public.visit_products_not_agreed OWNER TO postgres;

--
-- TOC entry 244 (class 1259 OID 21668)
-- Name: visit_products_promoted; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.visit_products_promoted (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    visit_id uuid NOT NULL,
    product_id uuid NOT NULL
);


ALTER TABLE public.visit_products_promoted OWNER TO postgres;

--
-- TOC entry 243 (class 1259 OID 21645)
-- Name: visits; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.visits (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    representative_name character varying(255) NOT NULL,
    representative_id uuid NOT NULL,
    area_territory character varying(255),
    visited_with_coworker_id uuid,
    doctor_chemist_name character varying(255),
    specialisation character varying(255),
    total_number_of_visits integer DEFAULT 1,
    purpose_of_visit text,
    key_discussion_points text,
    doctor_interest_level character varying(100),
    doctor_queries text,
    expected_monthly_volume character varying(100),
    actual_orders_sales text,
    competitor_brands text,
    reasons_for_preferring_competitor text,
    market_feedback text,
    challenges_faced text,
    additional_notes text,
    status character varying(20) DEFAULT 'submitted'::character varying,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT visits_status_check CHECK (((status)::text = ANY ((ARRAY['draft'::character varying, 'submitted'::character varying, 'approved'::character varying, 'rejected'::character varying])::text[])))
);


ALTER TABLE public.visits OWNER TO postgres;

--
-- TOC entry 4344 (class 2606 OID 22899)
-- Name: app_version_configs app_version_configs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_version_configs
    ADD CONSTRAINT app_version_configs_pkey PRIMARY KEY (id);


--
-- TOC entry 4215 (class 2606 OID 21269)
-- Name: attendance attendance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_pkey PRIMARY KEY (id);


--
-- TOC entry 4217 (class 2606 OID 21271)
-- Name: attendance attendance_user_id_date_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendance
    ADD CONSTRAINT attendance_user_id_date_key UNIQUE (user_id, date);


--
-- TOC entry 4162 (class 2606 OID 21059)
-- Name: branches branches_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.branches
    ADD CONSTRAINT branches_code_key UNIQUE (code);


--
-- TOC entry 4164 (class 2606 OID 21057)
-- Name: branches branches_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.branches
    ADD CONSTRAINT branches_name_key UNIQUE (name);


--
-- TOC entry 4166 (class 2606 OID 21055)
-- Name: branches branches_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.branches
    ADD CONSTRAINT branches_pkey PRIMARY KEY (id);


--
-- TOC entry 4249 (class 2606 OID 21461)
-- Name: chemist_annual_turnover chemist_annual_turnover_chemist_id_year_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemist_annual_turnover
    ADD CONSTRAINT chemist_annual_turnover_chemist_id_year_key UNIQUE (chemist_id, year);


--
-- TOC entry 4251 (class 2606 OID 21459)
-- Name: chemist_annual_turnover chemist_annual_turnover_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemist_annual_turnover
    ADD CONSTRAINT chemist_annual_turnover_pkey PRIMARY KEY (id);


--
-- TOC entry 4278 (class 2606 OID 21613)
-- Name: chemist_visits chemist_visits_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemist_visits
    ADD CONSTRAINT chemist_visits_pkey PRIMARY KEY (id);


--
-- TOC entry 4242 (class 2606 OID 21447)
-- Name: chemists chemists_drug_license_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemists
    ADD CONSTRAINT chemists_drug_license_number_key UNIQUE (drug_license_number);


--
-- TOC entry 4244 (class 2606 OID 21445)
-- Name: chemists chemists_email_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemists
    ADD CONSTRAINT chemists_email_id_key UNIQUE (email_id);


--
-- TOC entry 4246 (class 2606 OID 21443)
-- Name: chemists chemists_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemists
    ADD CONSTRAINT chemists_pkey PRIMARY KEY (id);


--
-- TOC entry 4168 (class 2606 OID 21072)
-- Name: departments departments_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_code_key UNIQUE (code);


--
-- TOC entry 4170 (class 2606 OID 21070)
-- Name: departments departments_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_name_key UNIQUE (name);


--
-- TOC entry 4172 (class 2606 OID 21068)
-- Name: departments departments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.departments
    ADD CONSTRAINT departments_pkey PRIMARY KEY (id);


--
-- TOC entry 4174 (class 2606 OID 21085)
-- Name: designations designations_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.designations
    ADD CONSTRAINT designations_name_key UNIQUE (name);


--
-- TOC entry 4176 (class 2606 OID 21083)
-- Name: designations designations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.designations
    ADD CONSTRAINT designations_pkey PRIMARY KEY (id);


--
-- TOC entry 4240 (class 2606 OID 21423)
-- Name: doctor_visit_history doctor_visit_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_visit_history
    ADD CONSTRAINT doctor_visit_history_pkey PRIMARY KEY (id);


--
-- TOC entry 4274 (class 2606 OID 21587)
-- Name: doctor_visits doctor_visits_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_visits
    ADD CONSTRAINT doctor_visits_pkey PRIMARY KEY (id);


--
-- TOC entry 4238 (class 2606 OID 21408)
-- Name: doctors doctors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);


--
-- TOC entry 4178 (class 2606 OID 21098)
-- Name: employment_types employment_types_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employment_types
    ADD CONSTRAINT employment_types_code_key UNIQUE (code);


--
-- TOC entry 4180 (class 2606 OID 21096)
-- Name: employment_types employment_types_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employment_types
    ADD CONSTRAINT employment_types_name_key UNIQUE (name);


--
-- TOC entry 4182 (class 2606 OID 21094)
-- Name: employment_types employment_types_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employment_types
    ADD CONSTRAINT employment_types_pkey PRIMARY KEY (id);


--
-- TOC entry 4316 (class 2606 OID 21844)
-- Name: expense_settings expense_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expense_settings
    ADD CONSTRAINT expense_settings_pkey PRIMARY KEY (id);


--
-- TOC entry 4318 (class 2606 OID 21863)
-- Name: expenses expenses_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);


--
-- TOC entry 4160 (class 2606 OID 21041)
-- Name: head_offices head_offices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.head_offices
    ADD CONSTRAINT head_offices_pkey PRIMARY KEY (id);


--
-- TOC entry 4236 (class 2606 OID 21388)
-- Name: holidays holidays_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.holidays
    ADD CONSTRAINT holidays_pkey PRIMARY KEY (id);


--
-- TOC entry 4222 (class 2606 OID 21319)
-- Name: leave_types leave_types_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_types
    ADD CONSTRAINT leave_types_code_key UNIQUE (code);


--
-- TOC entry 4224 (class 2606 OID 21317)
-- Name: leave_types leave_types_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_types
    ADD CONSTRAINT leave_types_name_key UNIQUE (name);


--
-- TOC entry 4226 (class 2606 OID 21315)
-- Name: leave_types leave_types_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leave_types
    ADD CONSTRAINT leave_types_pkey PRIMARY KEY (id);


--
-- TOC entry 4233 (class 2606 OID 21350)
-- Name: leaves leaves_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leaves
    ADD CONSTRAINT leaves_pkey PRIMARY KEY (id);


--
-- TOC entry 4347 (class 2606 OID 22933)
-- Name: location_events location_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.location_events
    ADD CONSTRAINT location_events_pkey PRIMARY KEY (id);


--
-- TOC entry 4308 (class 2606 OID 21752)
-- Name: location_history location_history_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.location_history
    ADD CONSTRAINT location_history_pkey PRIMARY KEY (id);


--
-- TOC entry 4304 (class 2606 OID 21735)
-- Name: locations locations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.locations
    ADD CONSTRAINT locations_pkey PRIMARY KEY (id);


--
-- TOC entry 4332 (class 2606 OID 21955)
-- Name: notification_recipients notification_recipients_notification_id_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_recipients
    ADD CONSTRAINT notification_recipients_notification_id_user_id_key UNIQUE (notification_id, user_id);


--
-- TOC entry 4334 (class 2606 OID 21953)
-- Name: notification_recipients notification_recipients_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_recipients
    ADD CONSTRAINT notification_recipients_pkey PRIMARY KEY (id);


--
-- TOC entry 4327 (class 2606 OID 21939)
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- TOC entry 4272 (class 2606 OID 21571)
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- TOC entry 4322 (class 2606 OID 21911)
-- Name: payroll_settings payroll_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_settings
    ADD CONSTRAINT payroll_settings_pkey PRIMARY KEY (id);


--
-- TOC entry 4324 (class 2606 OID 21913)
-- Name: payroll_settings payroll_settings_shift_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_settings
    ADD CONSTRAINT payroll_settings_shift_id_key UNIQUE (shift_id);


--
-- TOC entry 4342 (class 2606 OID 22029)
-- Name: pdf_files pdf_files_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pdf_files
    ADD CONSTRAINT pdf_files_pkey PRIMARY KEY (id);


--
-- TOC entry 4260 (class 2606 OID 21508)
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- TOC entry 4264 (class 2606 OID 21519)
-- Name: sales_activities sales_activities_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales_activities
    ADD CONSTRAINT sales_activities_pkey PRIMARY KEY (id);


--
-- TOC entry 4267 (class 2606 OID 21543)
-- Name: sales_targets sales_targets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales_targets
    ADD CONSTRAINT sales_targets_pkey PRIMARY KEY (id);


--
-- TOC entry 4270 (class 2606 OID 21545)
-- Name: sales_targets sales_targets_user_id_target_month_target_year_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.sales_targets
    ADD CONSTRAINT sales_targets_user_id_target_month_target_year_key UNIQUE (user_id, target_month, target_year);


--
-- TOC entry 4206 (class 2606 OID 21219)
-- Name: shifts shifts_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shifts
    ADD CONSTRAINT shifts_name_key UNIQUE (name);


--
-- TOC entry 4208 (class 2606 OID 21217)
-- Name: shifts shifts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.shifts
    ADD CONSTRAINT shifts_pkey PRIMARY KEY (id);


--
-- TOC entry 4154 (class 2606 OID 21032)
-- Name: states states_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_code_key UNIQUE (code);


--
-- TOC entry 4156 (class 2606 OID 21030)
-- Name: states states_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_name_key UNIQUE (name);


--
-- TOC entry 4158 (class 2606 OID 21028)
-- Name: states states_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.states
    ADD CONSTRAINT states_pkey PRIMARY KEY (id);


--
-- TOC entry 4255 (class 2606 OID 21491)
-- Name: stockist_annual_turnover stockist_annual_turnover_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stockist_annual_turnover
    ADD CONSTRAINT stockist_annual_turnover_pkey PRIMARY KEY (id);


--
-- TOC entry 4258 (class 2606 OID 21493)
-- Name: stockist_annual_turnover stockist_annual_turnover_stockist_id_year_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stockist_annual_turnover
    ADD CONSTRAINT stockist_annual_turnover_stockist_id_year_key UNIQUE (stockist_id, year);


--
-- TOC entry 4282 (class 2606 OID 21634)
-- Name: stockist_visits stockist_visits_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stockist_visits
    ADD CONSTRAINT stockist_visits_pkey PRIMARY KEY (id);


--
-- TOC entry 4253 (class 2606 OID 21479)
-- Name: stockists stockists_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stockists
    ADD CONSTRAINT stockists_pkey PRIMARY KEY (id);


--
-- TOC entry 4312 (class 2606 OID 21771)
-- Name: stop_events stop_events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stop_events
    ADD CONSTRAINT stop_events_pkey PRIMARY KEY (id);


--
-- TOC entry 4336 (class 2606 OID 21977)
-- Name: tickets tickets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.tickets
    ADD CONSTRAINT tickets_pkey PRIMARY KEY (id);


--
-- TOC entry 4196 (class 2606 OID 21165)
-- Name: user_head_offices user_head_offices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_head_offices
    ADD CONSTRAINT user_head_offices_pkey PRIMARY KEY (id);


--
-- TOC entry 4199 (class 2606 OID 21167)
-- Name: user_head_offices user_head_offices_user_id_head_office_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_head_offices
    ADD CONSTRAINT user_head_offices_user_id_head_office_id_key UNIQUE (user_id, head_office_id);


--
-- TOC entry 4201 (class 2606 OID 21186)
-- Name: user_managers user_managers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_managers
    ADD CONSTRAINT user_managers_pkey PRIMARY KEY (id);


--
-- TOC entry 4204 (class 2606 OID 21188)
-- Name: user_managers user_managers_user_id_manager_id_manager_type_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_managers
    ADD CONSTRAINT user_managers_user_id_manager_id_manager_type_key UNIQUE (user_id, manager_id, manager_type);


--
-- TOC entry 4210 (class 2606 OID 21236)
-- Name: user_shifts user_shifts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_shifts
    ADD CONSTRAINT user_shifts_pkey PRIMARY KEY (id);


--
-- TOC entry 4213 (class 2606 OID 21238)
-- Name: user_shifts user_shifts_user_id_shift_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.user_shifts
    ADD CONSTRAINT user_shifts_user_id_shift_id_key UNIQUE (user_id, shift_id);


--
-- TOC entry 4190 (class 2606 OID 21118)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 4192 (class 2606 OID 21116)
-- Name: users users_employee_code_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_employee_code_key UNIQUE (employee_code);


--
-- TOC entry 4194 (class 2606 OID 21114)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- TOC entry 4338 (class 2606 OID 22000)
-- Name: versions versions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.versions
    ADD CONSTRAINT versions_pkey PRIMARY KEY (id);


--
-- TOC entry 4340 (class 2606 OID 22002)
-- Name: versions versions_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.versions
    ADD CONSTRAINT versions_user_id_key UNIQUE (user_id);


--
-- TOC entry 4291 (class 2606 OID 21691)
-- Name: visit_products_agreed visit_products_agreed_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_agreed
    ADD CONSTRAINT visit_products_agreed_pkey PRIMARY KEY (id);


--
-- TOC entry 4294 (class 2606 OID 21693)
-- Name: visit_products_agreed visit_products_agreed_visit_id_product_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_agreed
    ADD CONSTRAINT visit_products_agreed_visit_id_product_id_key UNIQUE (visit_id, product_id);


--
-- TOC entry 4296 (class 2606 OID 21709)
-- Name: visit_products_not_agreed visit_products_not_agreed_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_not_agreed
    ADD CONSTRAINT visit_products_not_agreed_pkey PRIMARY KEY (id);


--
-- TOC entry 4299 (class 2606 OID 21711)
-- Name: visit_products_not_agreed visit_products_not_agreed_visit_id_product_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_not_agreed
    ADD CONSTRAINT visit_products_not_agreed_visit_id_product_id_key UNIQUE (visit_id, product_id);


--
-- TOC entry 4286 (class 2606 OID 21673)
-- Name: visit_products_promoted visit_products_promoted_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_promoted
    ADD CONSTRAINT visit_products_promoted_pkey PRIMARY KEY (id);


--
-- TOC entry 4289 (class 2606 OID 21675)
-- Name: visit_products_promoted visit_products_promoted_visit_id_product_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_promoted
    ADD CONSTRAINT visit_products_promoted_visit_id_product_id_key UNIQUE (visit_id, product_id);


--
-- TOC entry 4284 (class 2606 OID 21657)
-- Name: visits visits_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visits
    ADD CONSTRAINT visits_pkey PRIMARY KEY (id);


--
-- TOC entry 4247 (class 1259 OID 22795)
-- Name: chemist_annual_turnover_chemist_id_year; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX chemist_annual_turnover_chemist_id_year ON public.chemist_annual_turnover USING btree (chemist_id, year);


--
-- TOC entry 4218 (class 1259 OID 22042)
-- Name: idx_attendance_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_date ON public.attendance USING btree (date);


--
-- TOC entry 4219 (class 1259 OID 22043)
-- Name: idx_attendance_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_status ON public.attendance USING btree (status);


--
-- TOC entry 4220 (class 1259 OID 22041)
-- Name: idx_attendance_user_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendance_user_date ON public.attendance USING btree (user_id, date DESC);


--
-- TOC entry 4279 (class 1259 OID 22050)
-- Name: idx_chemist_visits_user_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_chemist_visits_user_date ON public.chemist_visits USING btree (user_id, date DESC);


--
-- TOC entry 4275 (class 1259 OID 22049)
-- Name: idx_doctor_visits_doctor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_doctor_visits_doctor ON public.doctor_visits USING btree (doctor_id);


--
-- TOC entry 4276 (class 1259 OID 22048)
-- Name: idx_doctor_visits_user_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_doctor_visits_user_date ON public.doctor_visits USING btree (user_id, date DESC);


--
-- TOC entry 4319 (class 1259 OID 22062)
-- Name: idx_expenses_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_status ON public.expenses USING btree (status);


--
-- TOC entry 4320 (class 1259 OID 22061)
-- Name: idx_expenses_user_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_expenses_user_date ON public.expenses USING btree (user_id, date DESC);


--
-- TOC entry 4227 (class 1259 OID 22057)
-- Name: idx_leaves_approval_flow; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leaves_approval_flow ON public.leaves USING gin (approval_flow);


--
-- TOC entry 4228 (class 1259 OID 22055)
-- Name: idx_leaves_employee_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leaves_employee_date ON public.leaves USING btree (employee_id, start_date DESC);


--
-- TOC entry 4229 (class 1259 OID 22056)
-- Name: idx_leaves_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_leaves_status ON public.leaves USING btree (status);


--
-- TOC entry 4300 (class 1259 OID 22046)
-- Name: idx_locations_coordinates; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_locations_coordinates ON public.locations USING btree (latitude, longitude);


--
-- TOC entry 4301 (class 1259 OID 22045)
-- Name: idx_locations_timestamp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_locations_timestamp ON public.locations USING btree ("timestamp" DESC);


--
-- TOC entry 4302 (class 1259 OID 22044)
-- Name: idx_locations_user_timestamp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_locations_user_timestamp ON public.locations USING btree (user_id, "timestamp" DESC);


--
-- TOC entry 4328 (class 1259 OID 22060)
-- Name: idx_notification_recipients_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notification_recipients_read ON public.notification_recipients USING btree (is_read);


--
-- TOC entry 4329 (class 1259 OID 22059)
-- Name: idx_notification_recipients_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notification_recipients_user ON public.notification_recipients USING btree (user_id);


--
-- TOC entry 4325 (class 1259 OID 22058)
-- Name: idx_notifications_sender; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_sender ON public.notifications USING btree (sender_id);


--
-- TOC entry 4261 (class 1259 OID 22053)
-- Name: idx_sales_activities_datetime; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sales_activities_datetime ON public.sales_activities USING btree (date_time DESC);


--
-- TOC entry 4262 (class 1259 OID 22052)
-- Name: idx_sales_activities_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sales_activities_user ON public.sales_activities USING btree (user_id);


--
-- TOC entry 4265 (class 1259 OID 22054)
-- Name: idx_sales_targets_user_period; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_sales_targets_user_period ON public.sales_targets USING btree (user_id, target_year, target_month);


--
-- TOC entry 4280 (class 1259 OID 22051)
-- Name: idx_stockist_visits_user_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stockist_visits_user_date ON public.stockist_visits USING btree (user_id, date DESC);


--
-- TOC entry 4183 (class 1259 OID 22040)
-- Name: idx_users_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_active ON public.users USING btree (is_active);


--
-- TOC entry 4184 (class 1259 OID 22036)
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- TOC entry 4185 (class 1259 OID 22035)
-- Name: idx_users_employee_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_employee_code ON public.users USING btree (employee_code);


--
-- TOC entry 4186 (class 1259 OID 22038)
-- Name: idx_users_head_office; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_head_office ON public.users USING btree (head_office_id);


--
-- TOC entry 4187 (class 1259 OID 22037)
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- TOC entry 4188 (class 1259 OID 22039)
-- Name: idx_users_state; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_state ON public.users USING btree (state_id);


--
-- TOC entry 4230 (class 1259 OID 22910)
-- Name: leaves_employee_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX leaves_employee_id ON public.leaves USING btree (employee_id);


--
-- TOC entry 4231 (class 1259 OID 22911)
-- Name: leaves_leave_type_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX leaves_leave_type_id ON public.leaves USING btree (leave_type_id);


--
-- TOC entry 4234 (class 1259 OID 22912)
-- Name: leaves_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX leaves_status ON public.leaves USING btree (status);


--
-- TOC entry 4345 (class 1259 OID 22940)
-- Name: location_events_event_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX location_events_event_type ON public.location_events USING btree (event_type);


--
-- TOC entry 4348 (class 1259 OID 22939)
-- Name: location_events_user_id_timestamp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX location_events_user_id_timestamp ON public.location_events USING btree (user_id, "timestamp");


--
-- TOC entry 4309 (class 1259 OID 22926)
-- Name: location_history_user_id_start_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX location_history_user_id_start_time ON public.location_history USING btree (user_id, start_time);


--
-- TOC entry 4310 (class 1259 OID 22882)
-- Name: location_history_user_start_time_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX location_history_user_start_time_idx ON public.location_history USING btree (user_id, start_time);


--
-- TOC entry 4305 (class 1259 OID 22913)
-- Name: locations_user_id_timestamp; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX locations_user_id_timestamp ON public.locations USING btree (user_id, "timestamp");


--
-- TOC entry 4306 (class 1259 OID 22873)
-- Name: locations_user_timestamp_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX locations_user_timestamp_idx ON public.locations USING btree (user_id, "timestamp");


--
-- TOC entry 4330 (class 1259 OID 22861)
-- Name: notification_recipients_notification_id_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX notification_recipients_notification_id_user_id ON public.notification_recipients USING btree (notification_id, user_id);


--
-- TOC entry 4268 (class 1259 OID 22806)
-- Name: sales_targets_user_id_target_month_target_year; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX sales_targets_user_id_target_month_target_year ON public.sales_targets USING btree (user_id, target_month, target_year);


--
-- TOC entry 4256 (class 1259 OID 22805)
-- Name: stockist_annual_turnover_stockist_id_year; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX stockist_annual_turnover_stockist_id_year ON public.stockist_annual_turnover USING btree (stockist_id, year);


--
-- TOC entry 4313 (class 1259 OID 22925)
-- Name: stop_events_user_id_start_time; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stop_events_user_id_start_time ON public.stop_events USING btree (user_id, start_time);


--
-- TOC entry 4314 (class 1259 OID 22890)
-- Name: stop_events_user_start_time_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX stop_events_user_start_time_idx ON public.stop_events USING btree (user_id, start_time);


--
-- TOC entry 4197 (class 1259 OID 22862)
-- Name: user_head_offices_user_id_head_office_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX user_head_offices_user_id_head_office_id ON public.user_head_offices USING btree (user_id, head_office_id);


--
-- TOC entry 4202 (class 1259 OID 22863)
-- Name: user_managers_user_id_manager_id_manager_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX user_managers_user_id_manager_id_manager_type ON public.user_managers USING btree (user_id, manager_id, manager_type);


--
-- TOC entry 4211 (class 1259 OID 22820)
-- Name: user_shifts_user_id_shift_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX user_shifts_user_id_shift_id ON public.user_shifts USING btree (user_id, shift_id);


--
-- TOC entry 4292 (class 1259 OID 22818)
-- Name: visit_products_agreed_visit_id_product_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX visit_products_agreed_visit_id_product_id ON public.visit_products_agreed USING btree (visit_id, product_id);


--
-- TOC entry 4297 (class 1259 OID 22819)
-- Name: visit_products_not_agreed_visit_id_product_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX visit_products_not_agreed_visit_id_product_id ON public.visit_products_not_agreed USING btree (visit_id, product_id);


--
-- TOC entry 4287 (class 1259 OID 22817)
-- Name: visit_products_promoted_visit_id_product_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX visit_products_promoted_visit_id_product_id ON public.visit_products_promoted USING btree (visit_id, product_id);


--
-- TOC entry 4375 (class 2620 OID 22112)
-- Name: attendance update_attendance_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_attendance_updated_at BEFORE UPDATE ON public.attendance FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4369 (class 2620 OID 22106)
-- Name: branches update_branches_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_branches_updated_at BEFORE UPDATE ON public.branches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4380 (class 2620 OID 22117)
-- Name: chemists update_chemists_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_chemists_updated_at BEFORE UPDATE ON public.chemists FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4370 (class 2620 OID 22107)
-- Name: departments update_departments_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_departments_updated_at BEFORE UPDATE ON public.departments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4371 (class 2620 OID 22108)
-- Name: designations update_designations_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_designations_updated_at BEFORE UPDATE ON public.designations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4379 (class 2620 OID 22116)
-- Name: doctors update_doctors_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON public.doctors FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4372 (class 2620 OID 22109)
-- Name: employment_types update_employment_types_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_employment_types_updated_at BEFORE UPDATE ON public.employment_types FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4368 (class 2620 OID 22105)
-- Name: head_offices update_head_offices_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_head_offices_updated_at BEFORE UPDATE ON public.head_offices FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4378 (class 2620 OID 22115)
-- Name: holidays update_holidays_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_holidays_updated_at BEFORE UPDATE ON public.holidays FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4376 (class 2620 OID 22113)
-- Name: leave_types update_leave_types_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_leave_types_updated_at BEFORE UPDATE ON public.leave_types FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4377 (class 2620 OID 22114)
-- Name: leaves update_leaves_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_leaves_updated_at BEFORE UPDATE ON public.leaves FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4382 (class 2620 OID 22119)
-- Name: products update_products_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4374 (class 2620 OID 22111)
-- Name: shifts update_shifts_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_shifts_updated_at BEFORE UPDATE ON public.shifts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4367 (class 2620 OID 22104)
-- Name: states update_states_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_states_updated_at BEFORE UPDATE ON public.states FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4381 (class 2620 OID 22118)
-- Name: stockists update_stockists_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_stockists_updated_at BEFORE UPDATE ON public.stockists FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4373 (class 2620 OID 22110)
-- Name: users update_users_updated_at; Type: TRIGGER; Schema: public; Owner: postgres
--

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- TOC entry 4364 (class 2606 OID 22900)
-- Name: app_version_configs app_version_configs_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_version_configs
    ADD CONSTRAINT app_version_configs_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- TOC entry 4365 (class 2606 OID 22905)
-- Name: app_version_configs app_version_configs_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.app_version_configs
    ADD CONSTRAINT app_version_configs_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.users(id);


--
-- TOC entry 4352 (class 2606 OID 21462)
-- Name: chemist_annual_turnover chemist_annual_turnover_chemist_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemist_annual_turnover
    ADD CONSTRAINT chemist_annual_turnover_chemist_id_fkey FOREIGN KEY (chemist_id) REFERENCES public.chemists(id) ON DELETE CASCADE;


--
-- TOC entry 4351 (class 2606 OID 21448)
-- Name: chemists chemists_head_office_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chemists
    ADD CONSTRAINT chemists_head_office_id_fkey FOREIGN KEY (head_office_id) REFERENCES public.head_offices(id);


--
-- TOC entry 4350 (class 2606 OID 21424)
-- Name: doctor_visit_history doctor_visit_history_doctor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_visit_history
    ADD CONSTRAINT doctor_visit_history_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.doctors(id) ON DELETE CASCADE;


--
-- TOC entry 4355 (class 2606 OID 21598)
-- Name: doctor_visits doctor_visits_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctor_visits
    ADD CONSTRAINT doctor_visits_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- TOC entry 4349 (class 2606 OID 21409)
-- Name: doctors doctors_head_office_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.doctors
    ADD CONSTRAINT doctors_head_office_id_fkey FOREIGN KEY (head_office_id) REFERENCES public.head_offices(id);


--
-- TOC entry 4366 (class 2606 OID 22934)
-- Name: location_events location_events_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.location_events
    ADD CONSTRAINT location_events_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- TOC entry 4363 (class 2606 OID 21956)
-- Name: notification_recipients notification_recipients_notification_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notification_recipients
    ADD CONSTRAINT notification_recipients_notification_id_fkey FOREIGN KEY (notification_id) REFERENCES public.notifications(id) ON DELETE CASCADE;


--
-- TOC entry 4362 (class 2606 OID 21914)
-- Name: payroll_settings payroll_settings_shift_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payroll_settings
    ADD CONSTRAINT payroll_settings_shift_id_fkey FOREIGN KEY (shift_id) REFERENCES public.shifts(id);


--
-- TOC entry 4354 (class 2606 OID 21494)
-- Name: stockist_annual_turnover stockist_annual_turnover_stockist_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stockist_annual_turnover
    ADD CONSTRAINT stockist_annual_turnover_stockist_id_fkey FOREIGN KEY (stockist_id) REFERENCES public.stockists(id) ON DELETE CASCADE;


--
-- TOC entry 4353 (class 2606 OID 21480)
-- Name: stockists stockists_head_office_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stockists
    ADD CONSTRAINT stockists_head_office_id_fkey FOREIGN KEY (head_office_id) REFERENCES public.head_offices(id);


--
-- TOC entry 4358 (class 2606 OID 21699)
-- Name: visit_products_agreed visit_products_agreed_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_agreed
    ADD CONSTRAINT visit_products_agreed_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- TOC entry 4359 (class 2606 OID 21694)
-- Name: visit_products_agreed visit_products_agreed_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_agreed
    ADD CONSTRAINT visit_products_agreed_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visits(id) ON DELETE CASCADE;


--
-- TOC entry 4360 (class 2606 OID 21717)
-- Name: visit_products_not_agreed visit_products_not_agreed_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_not_agreed
    ADD CONSTRAINT visit_products_not_agreed_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- TOC entry 4361 (class 2606 OID 21712)
-- Name: visit_products_not_agreed visit_products_not_agreed_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_not_agreed
    ADD CONSTRAINT visit_products_not_agreed_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visits(id) ON DELETE CASCADE;


--
-- TOC entry 4356 (class 2606 OID 21681)
-- Name: visit_products_promoted visit_products_promoted_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_promoted
    ADD CONSTRAINT visit_products_promoted_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- TOC entry 4357 (class 2606 OID 21676)
-- Name: visit_products_promoted visit_products_promoted_visit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.visit_products_promoted
    ADD CONSTRAINT visit_products_promoted_visit_id_fkey FOREIGN KEY (visit_id) REFERENCES public.visits(id) ON DELETE CASCADE;


-- Completed on 2025-10-04 10:42:03 IST

--
-- PostgreSQL database dump complete
--

