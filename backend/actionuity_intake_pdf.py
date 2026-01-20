from __future__ import annotations

import argparse
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas


def generate_actionuity_intake_pdf(output_path: Path | str) -> Path:
    """Generate the Actionuity intake PDF and return the output path."""
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    c = canvas.Canvas(str(output_path), pagesize=LETTER)
    w, h = LETTER

    def header(page_title: str) -> None:
        c.setFont("Helvetica-Bold", 14)
        c.drawString(0.75 * inch, h - 0.75 * inch, "Actionuity™")
        c.setFont("Helvetica", 10)
        c.drawString(
            0.75 * inch,
            h - 0.95 * inch,
            "New Business Formation Intake (True Fillable PDF)",
        )
        c.setStrokeColor(colors.black)
        c.line(0.75 * inch, h - 1.05 * inch, w - 0.75 * inch, h - 1.05 * inch)
        c.setFont("Helvetica-Bold", 11)
        c.drawString(0.75 * inch, h - 1.30 * inch, page_title)

    def section_title(y: float, text: str) -> float:
        c.setFont("Helvetica-Bold", 11)
        c.drawString(0.75 * inch, y, text)
        c.setLineWidth(0.6)
        c.line(0.75 * inch, y - 2, w - 0.75 * inch, y - 2)
        return y - 0.25 * inch

    def label(y: float, text: str) -> float:
        c.setFont("Helvetica", 9.5)
        c.drawString(0.80 * inch, y, text)
        return y - 0.18 * inch

    def tf(
        x: float,
        y: float,
        name: str,
        width: float,
        height: float = 14,
        multiline: bool = False,
    ) -> None:
        c.acroForm.textfield(
            name=name,
            x=x,
            y=y,
            width=width,
            height=height,
            borderStyle="inset",
            borderColor=colors.black,
            fillColor=colors.white,
            textColor=colors.black,
            forceBorder=True,
            multiline=multiline,
            fontName="Helvetica",
            fontSize=9,
        )

    def cb(x: float, y: float, name: str, checked: bool = False) -> None:
        c.acroForm.checkbox(
            name=name,
            x=x,
            y=y,
            buttonStyle="check",
            borderColor=colors.black,
            fillColor=colors.white,
            textColor=colors.black,
            forceBorder=True,
            checked=checked,
        )

    def radio(group: str, value: str, x: float, y: float) -> None:
        c.acroForm.radio(
            name=group,
            value=value,
            x=x,
            y=y,
            buttonStyle="circle",
            borderColor=colors.black,
            fillColor=colors.white,
            textColor=colors.black,
            selected=False,
        )

    # PAGE 1
    header("SECTION 1 — Founder Identity & Intent (Clarify)")
    y = h - 1.60 * inch

    y = label(y, "Legal Name (as it appears on government ID) *")
    tf(0.80 * inch, y - 2, "s1_legal_name", w - 1.55 * inch, 16)
    y -= 0.35 * inch

    y = label(y, "Preferred Business Name(s) (primary + alternates) *")
    tf(0.80 * inch, y - 2, "s1_business_names", w - 1.55 * inch, 32, multiline=True)
    y -= 0.55 * inch

    y = label(y, "Contact Information *")
    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Email:")
    tf(1.25 * inch, y - 4, "s1_email", 3.0 * inch, 16)
    c.drawString(4.35 * inch, y, "Phone:")
    tf(4.80 * inch, y - 4, "s1_phone", (w - 0.75 * inch) - 4.80 * inch, 16)
    y -= 0.35 * inch

    y = label(y, "State of Residence *")
    tf(0.80 * inch, y - 2, "s1_state_residence", 2.0 * inch, 16)
    y -= 0.35 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Founder Status (check all that apply)")
    y -= 0.18 * inch
    statuses = [
        ("Veteran-Owned", "s1_status_veteran"),
        ("Minority-Owned", "s1_status_minority"),
        ("Woman-Owned", "s1_status_woman"),
        ("Disability-Owned", "s1_status_disability"),
        ("None", "s1_status_none"),
    ]
    x0 = 0.85 * inch
    for i, (txt, nm) in enumerate(statuses):
        yy = y - (i * 0.20 * inch)
        cb(x0, yy - 2, nm)
        c.drawString(x0 + 0.18 * inch, yy, txt)
    # Special certifications free text
    yy = y - (len(statuses) * 0.20 * inch) - 0.05 * inch
    c.drawString(x0 + 0.18 * inch, yy, "Special Certifications (describe):")
    tf(3.10 * inch, yy - 4, "s1_status_certs", w - 3.85 * inch, 16)
    y = yy - 0.35 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Have you owned or operated a business before? *")
    radio("s1_prior_biz", "No", 3.55 * inch, y - 2)
    c.drawString(3.75 * inch, y, "No")
    radio("s1_prior_biz", "Yes", 4.35 * inch, y - 2)
    c.drawString(4.55 * inch, y, "Yes")
    y -= 0.22 * inch
    c.drawString(0.80 * inch, y, "If yes, describe (entity type, industry, outcome):")
    tf(0.80 * inch, y - 50, "s1_prior_biz_details", w - 1.55 * inch, 48, multiline=True)
    y -= 0.75 * inch

    y = label(y, "Primary motivation for starting this business *")
    tf(0.80 * inch, y - 50, "s1_motivation", w - 1.55 * inch, 48, multiline=True)
    y -= 0.85 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Intended time horizon *")
    options = [
        ("Side hustle", "side"),
        ("Transitioning to full-time", "transition"),
        ("Full-time from day one", "full"),
        ("Acquisition / scale-ready", "acq"),
    ]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in options:
        radio("s1_time_horizon", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        y2 -= 0.20 * inch
    y = y2 - 0.10 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Urgency level *")
    urg = [
        ("Just an idea", "idea"),
        ("Ready to move now", "now"),
        ("Overdue / already operating without structure", "overdue"),
    ]
    y2 = y - 0.20 * inch
    for txt, val in urg:
        radio("s1_urgency", val, 0.80 * inch, y2 - 2)
        c.drawString(1.00 * inch, y2, txt)
        y2 -= 0.20 * inch

    c.showPage()

    # PAGE 2
    header("SECTION 2 — Business Concept & Ideation (Clarify → Refine)")
    y = h - 1.60 * inch

    y = label(y, "Describe your business idea in plain English *")
    tf(0.80 * inch, y - 70, "s2_idea_plain", w - 1.55 * inch, 68, multiline=True)
    y -= 0.95 * inch

    y = label(y, "What problem does this business solve? *")
    tf(0.80 * inch, y - 70, "s2_problem", w - 1.55 * inch, 68, multiline=True)
    y -= 0.95 * inch

    y = label(y, "Who is the target customer? *")
    tf(0.80 * inch, y - 34, "s2_target_customer", w - 1.55 * inch, 32, multiline=True)
    y -= 0.60 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Industry / NAICS code (if known)")
    tf(2.60 * inch, y - 4, "s2_naics", 2.0 * inch, 16)
    y -= 0.28 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Business model *")
    bm = [("Service", "service"), ("Product", "product"), ("Hybrid", "hybrid")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in bm:
        radio("s2_business_model", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.20 * inch
    y -= 0.40 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Primary market scope *")
    scope = [
        ("Local", "local"),
        ("Regional", "regional"),
        ("National", "national"),
        ("Online / Digital", "online"),
    ]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in scope:
        radio("s2_scope", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.55 * inch
    y -= 0.45 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Competitive awareness *")
    comp = [
        ("No clear competitors", "none"),
        ("Some competitors identified", "some"),
        ("Clear, established competitors", "clear"),
    ]
    y2 = y - 0.20 * inch
    for txt, val in comp:
        radio("s2_competition", val, 0.80 * inch, y2 - 2)
        c.drawString(1.00 * inch, y2, txt)
        y2 -= 0.20 * inch
    y = y2 - 0.10 * inch

    c.setFont("Helvetica-Bold", 11)
    c.drawString(0.75 * inch, y, "Actionality Check")
    y -= 0.25 * inch

    y = label(y, "What happens if this business succeeds?")
    tf(0.80 * inch, y - 55, "s2_success", w - 1.55 * inch, 52, multiline=True)
    y -= 0.75 * inch

    y = label(y, "What happens if it fails?")
    tf(0.80 * inch, y - 55, "s2_fail", w - 1.55 * inch, 52, multiline=True)
    y -= 0.75 * inch

    y = label(y, "What must be true for this business to work? *")
    tf(0.80 * inch, y - 70, "s2_must_be_true", w - 1.55 * inch, 68, multiline=True)

    c.showPage()

    # PAGE 3: Sections 3-5
    header("SECTION 3–5 — Entity, Tax/Compliance, Banking/Accounting")
    y = h - 1.60 * inch

    y = section_title(y, "SECTION 3 — Entity Formation & Legal Structure (Audit)")
    y = label(y, "Desired state of formation *")
    tf(0.80 * inch, y - 4, "s3_state_formation", 2.5 * inch, 16)
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Preferred entity type *")
    etype = [("LLC", "llc"), ("S-Corp", "s"), ("C-Corp", "c"), ("Sole Prop", "sole"), ("Unsure", "unsure")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in etype:
        radio("s3_entity_type", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.05 * inch
    y -= 0.45 * inch

    y = label(y, "Ownership structure (list owners and percentages) *")
    tf(0.80 * inch, y - 55, "s3_ownership", w - 1.55 * inch, 52, multiline=True)
    y -= 0.80 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Registered agent preference *")
    radio("s3_reg_agent", "self", 2.55 * inch, y - 2)
    c.drawString(2.75 * inch, y, "Self")
    radio("s3_reg_agent", "service", 3.55 * inch, y - 2)
    c.drawString(3.75 * inch, y, "Service")
    radio("s3_reg_agent", "unsure", 4.65 * inch, y - 2)
    c.drawString(4.85 * inch, y, "Unsure")
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Operating agreement required? *")
    radio("s3_op_agreement", "yes", 3.10 * inch, y - 2)
    c.drawString(3.30 * inch, y, "Yes")
    radio("s3_op_agreement", "no", 3.80 * inch, y - 2)
    c.drawString(4.00 * inch, y, "No")
    radio("s3_op_agreement", "unsure", 4.50 * inch, y - 2)
    c.drawString(4.70 * inch, y, "Unsure")
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Does an entity already exist? *")
    radio("s3_exists", "no", 2.75 * inch, y - 2)
    c.drawString(2.95 * inch, y, "No")
    radio("s3_exists", "yes", 3.45 * inch, y - 2)
    c.drawString(3.65 * inch, y, "Yes")
    y -= 0.22 * inch
    c.drawString(0.80 * inch, y, "If yes: EIN / State / Formation Date")
    tf(0.80 * inch, y - 24, "s3_exist_details", w - 1.55 * inch, 22, multiline=True)
    y -= 0.45 * inch

    y = section_title(y, "SECTION 4 — Tax & Compliance Readiness (Audit → Optimize)")
    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "EIN status *")
    radio("s4_ein_status", "have", 2.05 * inch, y - 2)
    c.drawString(2.25 * inch, y, "Have it")
    radio("s4_ein_status", "need", 3.05 * inch, y - 2)
    c.drawString(3.25 * inch, y, "Need it")
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "IRS elections needed (select)")
    cb(3.10 * inch, y - 2, "s4_irselection_scorp")
    c.drawString(3.28 * inch, y, "S-Corp election")
    c.drawString(4.55 * inch, y, "Other:")
    tf(4.95 * inch, y - 4, "s4_irselection_other", (w - 0.75 * inch) - 4.95 * inch, 16)
    y -= 0.30 * inch

    y = label(y, "Expected first-year gross revenue * ($)")
    tf(3.10 * inch, y - 4, "s4_year1_rev", 1.5 * inch, 16)
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Sales tax required? *")
    radio("s4_sales_tax", "yes", 2.25 * inch, y - 2)
    c.drawString(2.45 * inch, y, "Yes")
    radio("s4_sales_tax", "no", 2.95 * inch, y - 2)
    c.drawString(3.15 * inch, y, "No")
    radio("s4_sales_tax", "unsure", 3.65 * inch, y - 2)
    c.drawString(3.85 * inch, y, "Unsure")
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Industry-specific licenses or permits *")
    radio("s4_licenses", "known", 3.25 * inch, y - 2)
    c.drawString(3.45 * inch, y, "Known (list)")
    radio("s4_licenses", "unsure", 4.45 * inch, y - 2)
    c.drawString(4.65 * inch, y, "Unsure")
    y -= 0.22 * inch
    tf(0.80 * inch, y - 24, "s4_licenses_list", w - 1.55 * inch, 22, multiline=True)
    y -= 0.45 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Accounting method preference *")
    radio("s4_acct_method", "cash", 3.15 * inch, y - 2)
    c.drawString(3.35 * inch, y, "Cash")
    radio("s4_acct_method", "accrual", 3.85 * inch, y - 2)
    c.drawString(4.05 * inch, y, "Accrual")
    radio("s4_acct_method", "unsure", 4.70 * inch, y - 2)
    c.drawString(4.90 * inch, y, "Unsure")
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Fiscal year preference *")
    radio("s4_fiscal", "calendar", 2.80 * inch, y - 2)
    c.drawString(3.00 * inch, y, "Calendar year")
    radio("s4_fiscal", "custom", 4.05 * inch, y - 2)
    c.drawString(4.25 * inch, y, "Custom")
    radio("s4_fiscal", "unsure", 5.00 * inch, y - 2)
    c.drawString(5.20 * inch, y, "Unsure")
    y -= 0.40 * inch

    y = section_title(y, "SECTION 5 — Banking, Finance & Accounting (Optimize)")
    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Business bank account opened? *")
    radio("s5_bank_opened", "yes", 3.15 * inch, y - 2)
    c.drawString(3.35 * inch, y, "Yes")
    radio("s5_bank_opened", "no", 3.85 * inch, y - 2)
    c.drawString(4.05 * inch, y, "No")
    y -= 0.30 * inch

    y = label(y, "Preferred bank (if any)")
    tf(2.20 * inch, y - 4, "s5_pref_bank", 3.0 * inch, 16)
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Accounting software currently used *")
    soft = [("QuickBooks", "qb"), ("Wave", "wave"), ("Other", "other"), ("None", "none")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in soft:
        radio("s5_acct_software", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.35 * inch
    y -= 0.40 * inch
    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "If 'Other', specify:")
    tf(2.05 * inch, y - 4, "s5_acct_software_other", 3.0 * inch, 16)
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Payroll needs *")
    pay = [("Immediate", "now"), ("Within 90 days", "90"), ("No payroll planned", "none")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in pay:
        radio("s5_payroll", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.80 * inch
    y -= 0.40 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Funding status (check all that apply)")
    y -= 0.18 * inch
    funds = [
        ("Bootstrapped", "s5_fund_boot"),
        ("Grant-seeking", "s5_fund_grant"),
        ("Investor-seeking", "s5_fund_invest"),
        ("Loan-seeking", "s5_fund_loan"),
    ]
    x = 0.85 * inch
    for i, (txt, nm) in enumerate(funds):
        yy = y - (i * 0.20 * inch)
        cb(x, yy - 2, nm)
        c.drawString(x + 0.18 * inch, yy, txt)
    y = y - (len(funds) * 0.20 * inch) - 0.05 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Primary credit considerations *")
    cred = [("Personal credit", "personal"), ("Business credit", "business"), ("Both", "both"), ("Unsure", "unsure")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in cred:
        radio("s5_credit", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.50 * inch

    c.showPage()

    # PAGE 4: Sections 6-8
    header("SECTION 6–8 — Ops, Offer/GTM, Risk/Protection")
    y = h - 1.60 * inch

    y = section_title(y, "SECTION 6 — Operations & Execution Capacity (Enhance)")
    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Founder structure *")
    radio("s6_structure", "solo", 2.55 * inch, y - 2)
    c.drawString(2.75 * inch, y, "Solo founder")
    radio("s6_structure", "team", 3.75 * inch, y - 2)
    c.drawString(3.95 * inch, y, "Team")
    y -= 0.22 * inch
    c.drawString(0.80 * inch, y, "If team, list roles:")
    tf(1.95 * inch, y - 4, "s6_team_roles", w - 2.70 * inch, 16)
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Key roles needed in next 90 days (check all that apply)")
    y -= 0.18 * inch
    roles = [
        ("Admin", "s6_role_admin"),
        ("Sales", "s6_role_sales"),
        ("Operations", "s6_role_ops"),
        ("Technical", "s6_role_tech"),
        ("Marketing", "s6_role_mkt"),
    ]
    x = 0.85 * inch
    for i, (txt, nm) in enumerate(roles):
        yy = y - (i * 0.20 * inch)
        cb(x, yy - 2, nm)
        c.drawString(x + 0.18 * inch, yy, txt)
    y = y - (len(roles) * 0.20 * inch) - 0.05 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Weekly time commitment available *")
    wt = [("< 5 hours", "lt5"), ("5–10 hours", "5_10"), ("10–20 hours", "10_20"), ("20+ hours", "20p")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in wt:
        radio("s6_weekly_time", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.70 * inch
    y -= 0.40 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Systems currently in place (check all that apply)")
    y -= 0.18 * inch
    systems = [("Website", "s6_sys_web"), ("CRM", "s6_sys_crm"), ("Business email", "s6_sys_email"), ("None", "s6_sys_none")]
    for i, (txt, nm) in enumerate(systems):
        yy = y - (i * 0.20 * inch)
        cb(0.85 * inch, yy - 2, nm)
        c.drawString(1.03 * inch, yy, txt)
    y = y - (len(systems) * 0.20 * inch) - 0.05 * inch

    y = label(y, "Anticipated operational bottlenecks")
    tf(0.80 * inch, y - 55, "s6_bottlenecks", w - 1.55 * inch, 52, multiline=True)
    y -= 0.75 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "On a scale of 1–10, how ready are you to execute? *")
    tf(4.05 * inch, y - 4, "s6_ready_1_10", 0.8 * inch, 16)
    y -= 0.30 * inch

    y = label(y, "What support would accelerate execution the most? *")
    tf(0.80 * inch, y - 55, "s6_support", w - 1.55 * inch, 52, multiline=True)
    y -= 0.80 * inch

    y = section_title(y, "SECTION 7 — Offer, Pricing & Go-To-Market (Enhance)")
    y = label(y, "Core offer description *")
    tf(0.80 * inch, y - 55, "s7_offer", w - 1.55 * inch, 52, multiline=True)
    y -= 0.75 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Pricing model *")
    pm = [("Hourly", "hourly"), ("Fixed price", "fixed"), ("Subscription", "sub"), ("Contract-based", "contract"), ("Other", "other")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in pm:
        radio("s7_pricing_model", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.30 * inch
    y -= 0.40 * inch
    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "If 'Other', specify:")
    tf(2.05 * inch, y - 4, "s7_pricing_other", 3.0 * inch, 16)
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "First revenue targets ($)")
    c.drawString(2.40 * inch, y, "30-day:")
    tf(2.90 * inch, y - 4, "s7_rev_30", 1.0 * inch, 16)
    c.drawString(4.05 * inch, y, "90-day:")
    tf(4.55 * inch, y - 4, "s7_rev_90", 1.0 * inch, 16)
    c.drawString(5.70 * inch, y, "180-day:")
    tf(6.25 * inch, y - 4, "s7_rev_180", 1.0 * inch, 16)
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Primary sales method *")
    sm = [("Direct outreach", "direct"), ("Online sales", "online"), ("Referrals", "ref"), ("Contracts / RFPs", "contracts")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in sm:
        radio("s7_sales_method", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.70 * inch
    y -= 0.40 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Marketing comfort level *")
    mc = [("Low", "low"), ("Medium", "med"), ("High", "high")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in mc:
        radio("s7_marketing", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.10 * inch
    y -= 0.35 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Existing audience or customer base? *")
    radio("s7_audience", "yes", 3.35 * inch, y - 2)
    c.drawString(3.55 * inch, y, "Yes")
    radio("s7_audience", "no", 4.05 * inch, y - 2)
    c.drawString(4.25 * inch, y, "No")
    y -= 0.45 * inch

    y = section_title(y, "SECTION 8 — Risk, Protection & Guardrails (Scale-Safe)")
    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Insurance needs (check all that apply)")
    y -= 0.18 * inch
    ins = [
        ("General Liability (GL)", "s8_ins_gl"),
        ("Errors & Omissions (E&O)", "s8_ins_eo"),
        ("Cyber", "s8_ins_cyber"),
        ("Unsure", "s8_ins_unsure"),
    ]
    for i, (txt, nm) in enumerate(ins):
        yy = y - (i * 0.20 * inch)
        cb(0.85 * inch, yy - 2, nm)
        c.drawString(1.03 * inch, yy, txt)
    y = y - (len(ins) * 0.20 * inch) - 0.05 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "IP considerations (check all that apply)")
    cb(2.45 * inch, y - 2, "s8_ip_tm")
    c.drawString(2.63 * inch, y, "Trademark")
    cb(3.55 * inch, y - 2, "s8_ip_cr")
    c.drawString(3.73 * inch, y, "Copyright")
    cb(4.55 * inch, y - 2, "s8_ip_none")
    c.drawString(4.73 * inch, y, "None")
    cb(5.35 * inch, y - 2, "s8_ip_unsure")
    c.drawString(5.53 * inch, y, "Unsure")
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Personal risk tolerance *")
    rt = [("Low", "low"), ("Moderate", "mod"), ("High", "high")]
    x = 2.40 * inch
    y2 = y
    for txt, val in rt:
        radio("s8_risk_tol", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.10 * inch
    y -= 0.30 * inch

    y = label(y, "Known compliance concerns")
    tf(0.80 * inch, y - 40, "s8_compliance", w - 1.55 * inch, 38, multiline=True)
    y -= 0.60 * inch

    y = label(y, "What would most likely cause this business to stall or fail? *")
    tf(0.80 * inch, y - 55, "s8_fail_reason", w - 1.55 * inch, 52, multiline=True)

    c.showPage()

    # PAGE 5: Sections 9-10
    header("SECTION 9–10 — Scaling Vision + Execution Trigger & Consent")
    y = h - 1.60 * inch

    y = section_title(y, "SECTION 9 — Scaling Vision & Long-Term Intent (Scale)")
    y = label(y, "3-year vision for the business *")
    tf(0.80 * inch, y - 70, "s9_vision_3y", w - 1.55 * inch, 68, multiline=True)
    y -= 0.95 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Exit intent *")
    ei = [
        ("Lifestyle business", "life"),
        ("Legacy / family business", "legacy"),
        ("Sale or acquisition", "sale"),
        ("Unknown", "unk"),
    ]
    y2 = y - 0.20 * inch
    for txt, val in ei:
        radio("s9_exit", val, 0.80 * inch, y2 - 2)
        c.drawString(1.00 * inch, y2, txt)
        y2 -= 0.20 * inch
    y = y2 - 0.10 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Operating preference *")
    radio("s9_operating", "systems", 2.55 * inch, y - 2)
    c.drawString(2.75 * inch, y, "Systems-first")
    radio("s9_operating", "hustle", 3.75 * inch, y - 2)
    c.drawString(3.95 * inch, y, "Hustle-first")
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Interest in automation or AI support *")
    ais = [("Low", "low"), ("Medium", "med"), ("High", "high")]
    x = 3.15 * inch
    for txt, val in ais:
        radio("s9_ai_interest", val, x, y - 2)
        c.drawString(x + 0.20 * inch, y, txt)
        x += 1.10 * inch
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Desired level of involvement over time *")
    inv = [("Hands-on", "hands"), ("Strategic oversight", "strategic"), ("Owner only", "owner")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in inv:
        radio("s9_involve", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 2.10 * inch
    y -= 0.50 * inch

    y = section_title(y, "SECTION 10 — Execution Trigger & Consent")
    cb(0.85 * inch, y - 2, "s10_ack")
    c.setFont("Helvetica", 9.5)
    c.drawString(
        1.03 * inch,
        y,
        "I confirm that the information provided is accurate to the best of my knowledge. *",
    )
    y -= 0.25 * inch
    cb(0.85 * inch, y - 2, "s10_auth")
    c.drawString(
        1.03 * inch,
        y,
        "I authorize Actionuity™ to prepare and file documents on my behalf where applicable. *",
    )
    y -= 0.30 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Consent for next steps (check all that apply)")
    y -= 0.18 * inch
    steps = [
        ("Entity filing", "s10_step_entity"),
        ("EIN filing", "s10_step_ein"),
        ("Business bank setup", "s10_step_bank"),
        ("Accounting setup", "s10_step_acct"),
        ("Compliance calendar creation", "s10_step_calendar"),
    ]
    for i, (txt, nm) in enumerate(steps):
        yy = y - (i * 0.20 * inch)
        cb(0.85 * inch, yy - 2, nm)
        c.drawString(1.03 * inch, yy, txt)
    y = y - (len(steps) * 0.20 * inch) - 0.05 * inch

    c.setFont("Helvetica", 9.5)
    c.drawString(0.80 * inch, y, "Preferred communication method *")
    pcm = [("Email", "email"), ("Phone", "phone"), ("Text", "text"), ("Portal / dashboard", "portal")]
    x = 0.80 * inch
    y2 = y - 0.20 * inch
    for txt, val in pcm:
        radio("s10_comm", val, x, y2 - 2)
        c.drawString(x + 0.20 * inch, y2, txt)
        x += 1.70 * inch
    y -= 0.45 * inch

    y = label(y, "Signature (Full Legal Name) *")
    tf(0.80 * inch, y - 4, "s10_signature", 3.5 * inch, 16)
    c.setFont("Helvetica", 9.5)
    c.drawString(4.55 * inch, y, "Date *")
    tf(4.95 * inch, y - 4, "s10_date", (w - 0.75 * inch) - 4.95 * inch, 16)

    c.save()
    return output_path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Generate the Actionuity intake PDF.")
    parser.add_argument(
        "--output",
        default="/mnt/data/Actionuity_Intake_TrueFillable.pdf",
        help="Output path for the PDF.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    output_path = generate_actionuity_intake_pdf(args.output)
    print(output_path)


if __name__ == "__main__":
    main()
