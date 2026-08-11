import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY

def build_pdf(filename="SynapseOS_Hackathon_Pitch_and_Judge_Guide.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Custom styles
    primary_color = colors.HexColor("#6B21A8") # Purple
    secondary_color = colors.HexColor("#0F172A") # Dark slate
    accent_color = colors.HexColor("#0284C7") # Cyan/Blue
    bg_light = colors.HexColor("#F8FAFC")
    border_color = colors.HexColor("#E2E8F0")

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Title'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=primary_color,
        alignment=TA_CENTER
    )

    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=accent_color,
        alignment=TA_CENTER
    )

    heading1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=18,
        textColor=secondary_color,
        spaceBefore=14,
        spaceAfter=6
    )

    heading2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=15,
        textColor=primary_color,
        spaceBefore=10,
        spaceAfter=4
    )

    body_style = ParagraphStyle(
        'BodyTextCustom',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#1E293B"),
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'BulletCustom',
        parent=body_style,
        leftIndent=12,
        firstLineIndent=-8,
        spaceAfter=4
    )

    question_style = ParagraphStyle(
        'QuestionStyle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=14,
        textColor=primary_color,
        spaceBefore=8,
        spaceAfter=3
    )

    answer_style = ParagraphStyle(
        'AnswerStyle',
        parent=body_style,
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        leftIndent=10,
        textColor=colors.HexColor("#334155"),
        spaceAfter=8
    )

    story = []

    # Title Banner
    story.append(Paragraph("SynapseOS — Complete Hackathon Pitch & Judge Guide", title_style))
    story.append(Spacer(1, 4))
    story.append(Paragraph("AI-Native Enterprise Decision Intelligence Platform | Microsoft Hackathon (Notion Track)", subtitle_style))
    story.append(Spacer(1, 2))
    story.append(Paragraph("<b>Team Name:</b> AlgoCraft | <b>Team ID:</b> OCD3688CD879 | <b>College:</b> IMS Engineering College", ParagraphStyle('Meta', parent=subtitle_style, fontSize=9, textColor=colors.HexColor("#475569"))))
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=1.5, color=primary_color, spaceAfter=12))

    # Executive Summary & Pitch
    story.append(Paragraph("1. Executive Summary & 30-Second Pitch", heading1_style))
    story.append(Paragraph(
        "<b>30-Second Elevator Pitch for Judges:</b><br/>"
        "<i>\"Modern enterprises rely on fragmented tools like Teams, GitHub, Notion, Outlook, and ERPs, creating decision bottlenecks and lost organizational history. SynapseOS is an AI-Native Enterprise Operating System where 5 specialized AI agents (Strategy, Finance, Engineering, Risk, Customer Success) collaborate using <b>Notion as the Enterprise Brain</b> to analyze requests, create structured human approval cards inside Notion, and execute automated enterprise actions across Microsoft 365 and GitHub while preserving a complete audit trail.\"</i>",
        body_style
    ))
    story.append(Spacer(1, 8))

    # The Problem & Solution Table
    story.append(Paragraph("2. Problem Statement & Proposed Solution", heading1_style))
    prob_sol_data = [
        [Paragraph("<b>Existing Problem / Gap</b>", ParagraphStyle('TH1', parent=body_style, fontName='Helvetica-Bold', textColor=colors.white)), Paragraph("<b>SynapseOS Solution</b>", ParagraphStyle('TH2', parent=body_style, fontName='Helvetica-Bold', textColor=colors.white))],
        [Paragraph("Information is isolated across Teams, GitHub, Jira, Notion & Outlook.", body_style), Paragraph("Unifies organizational knowledge into <b>Notion Enterprise Brain</b>.", body_style)],
        [Paragraph("AI tools work individually, not collaboratively across departments.", body_style), Paragraph("Deploy <b>5 Specialized AI Agents</b> that debate and form consensus.", body_style)],
        [Paragraph("Decision reasoning is lost over time, forcing repeated manual analysis.", body_style), Paragraph("Stores full decision trails in <b>Notion Enterprise Decision Memory Graph (EDMG)</b>.", body_style)],
        [Paragraph("Manual approvals slow down business operations and delay execution.", body_style), Paragraph("Provides structured <b>Human-in-the-Loop approvals in Notion</b> with auto-execution.", body_style)]
    ]
    t_prob = Table(prob_sol_data, colWidths=[260, 280])
    t_prob.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_color),
        ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ('BACKGROUND', (0,1), (-1,-1), bg_light),
        ('PADDING', (0,0), (-1,-1), 6),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_prob)
    story.append(Spacer(1, 12))

    # Detailed Notion Integration Section (Mandatory Track)
    story.append(Paragraph("3. Notion Integration — Detailed Technical Breakdown (Mandatory Track)", heading1_style))
    story.append(Paragraph("Notion is the core foundation of SynapseOS, serving as the <b>Enterprise Brain (Organizational Memory)</b> in 3 critical layers:", body_style))

    notion_data = [
        [Paragraph("<b>Notion Layer</b>", ParagraphStyle('NH1', parent=body_style, fontName='Helvetica-Bold', textColor=colors.white)), Paragraph("<b>Technical API Implementation & Purpose</b>", ParagraphStyle('NH2', parent=body_style, fontName='Helvetica-Bold', textColor=colors.white))],
        [
            Paragraph("<b>1. Knowledge Retrieval<br/>(SOPs & Policies)</b>", body_style),
            Paragraph("Backend queries Notion database via <b>Notion REST API (<code>GET /api/notion/sops</code>)</b> to fetch company expenditure rules, GDPR compliance standards, and tech stack guidelines. AI agents evaluate requests strictly against these live Notion policies.", body_style)
        ],
        [
            Paragraph("<b>2. Human Governance<br/>(Approval Cards)</b>", body_style),
            Paragraph("When AI agents complete orchestration, the backend calls <b>Notion Pages API</b> to create a structured visual approval card inside Notion. Managers review AI consensus, key findings, and click Approve/Reject directly in Notion.", body_style)
        ],
        [
            Paragraph("<b>3. Decision Memory Graph<br/>(EDMG)</b>", body_style),
            Paragraph("Upon human decision, the complete decision trail (agent debate, risk levels, human feedback, timestamp) is logged into the <b>Notion EDMG database</b>. Future AI agent runs query this memory to reuse organizational knowledge.", body_style)
        ]
    ]
    t_notion = Table(notion_data, colWidths=[160, 380])
    t_notion.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), secondary_color),
        ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ('BACKGROUND', (0,1), (-1,-1), bg_light),
        ('PADDING', (0,0), (-1,-1), 6),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_notion)
    story.append(Spacer(1, 12))

    # Multi-Agent Framework
    story.append(Paragraph("4. Multi-Agent AI Framework Breakdown", heading1_style))
    story.append(Paragraph("SynapseOS employs 5 specialized AI agents coordinated by a Master Orchestrator Brain:", body_style))

    agent_data = [
        [Paragraph("<b>Agent Name</b>", ParagraphStyle('AH1', parent=body_style, fontName='Helvetica-Bold', textColor=colors.white)), Paragraph("<b>Department Role & Focus Area</b>", ParagraphStyle('AH2', parent=body_style, fontName='Helvetica-Bold', textColor=colors.white)), Paragraph("<b>Key Evaluation Output</b>", ParagraphStyle('AH3', parent=body_style, fontName='Helvetica-Bold', textColor=colors.white))],
        [Paragraph("<b>Strategy AI</b>", body_style), Paragraph("Market & Strategy Analysis", body_style), Paragraph("Evaluates product alignment, strategic value, competitive impact.", body_style)],
        [Paragraph("<b>Finance AI</b>", body_style), Paragraph("Budget & Financial Analysis", body_style), Paragraph("Audits budget limits vs Notion SOP-001 ($50k rule), calculates ROI.", body_style)],
        [Paragraph("<b>Engineering AI</b>", body_style), Paragraph("Technical Feasibility", body_style), Paragraph("Estimates sprint effort, architecture fit, dependency vulnerability.", body_style)],
        [Paragraph("<b>Risk & Compliance AI</b>", body_style), Paragraph("Governance & Risk Audit", body_style), Paragraph("Audits GDPR, HIPAA, ISO 27001 data compliance & Notion guardrails.", body_style)],
        [Paragraph("<b>Customer Success AI</b>", body_style), Paragraph("Customer & UX Impact", body_style), Paragraph("Predicts user experience impact, retention change, and NPS score.", body_style)]
    ]
    t_agent = Table(agent_data, colWidths=[120, 170, 250])
    t_agent.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), primary_color),
        ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ('BACKGROUND', (0,1), (-1,-1), bg_light),
        ('PADDING', (0,0), (-1,-1), 5),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t_agent)
    story.append(Spacer(1, 12))

    # System Architecture & Automated Execution
    story.append(Paragraph("5. Automated Action Execution Engine", heading1_style))
    story.append(Paragraph("Once a request is approved in Notion, SynapseOS automatically executes enterprise workflows:", body_style))
    story.append(Paragraph("• <b>Microsoft Teams:</b> Broadcasts announcement to <code>#department-announcements</code> channel with approved details.", bullet_style))
    story.append(Paragraph("• <b>GitHub Enterprise:</b> Creates Issue & Project Task auto-assigned to Tech Lead.", bullet_style))
    story.append(Paragraph("• <b>Microsoft Outlook & Calendar:</b> Schedules project kickoff meeting with department leadership.", bullet_style))
    story.append(Paragraph("• <b>ERP Ledger:</b> Allocates PO Budget code and updates financial ledger.", bullet_style))
    story.append(Spacer(1, 12))

    # Comprehensive Judge Q&A Section
    story.append(Paragraph("6. Comprehensive Judge Q&A Guide (Every Possible Question & Answer)", heading1_style))
    story.append(Paragraph("Be prepared with these confident, technical, and precise answers for the hackathon judges:", body_style))
    story.append(Spacer(1, 6))

    qa_list = [
        (
            "Q1: Why did you choose Notion as the Enterprise Brain instead of a standard SQL database?",
            "<b>Answer:</b> Traditional databases are structured data dumps that business users cannot easily read or edit. Notion is the enterprise standard for living documentation, SOPs, and project databases. By using Notion via API, business managers can update company policies in real-time in Notion without altering backend code, and AI agents immediately read those updated policies. Plus, Notion provides a native, collaborative UI for human governance."
        ),
        (
            "Q2: How does the Human-in-the-Loop governance flow work in SynapseOS?",
            "<b>Answer:</b> AI agents never execute enterprise actions autonomously without authorization. After the 5 specialized agents complete their debate, SynapseOS pushes a structured approval card into Notion containing the synthesized summary, agent recommendations, and risk scores. Human managers review the card inside Notion and click Approve or Reject. Only upon human approval does the backend execute actions in Teams, GitHub, and Outlook."
        ),
        (
            "Q3: What happens if two AI agents give conflicting recommendations (e.g., Strategy approves but Finance rejects)?",
            "<b>Answer:</b> The Master Orchestrator calculates a weighted consensus. If any agent raises a 'High Risk' flag or policy violation, the system marks the consensus as 'Approved with Conditions' or 'Requires Review', highlighting the exact conflict points in the Notion approval card so human managers can make an informed final call."
        ),
        (
            "Q4: How does SynapseOS integrate with Microsoft technologies?",
            "<b>Answer:</b> SynapseOS integrates seamlessly with Microsoft 365 services. When a decision is approved, it uses Microsoft Graph API to broadcast announcements in Microsoft Teams channels, schedule kickoff meetings in Outlook Calendar, and support Azure OpenAI (GPT-4o) for enterprise-grade AI reasoning."
        ),
        (
            "Q5: What is the Enterprise Decision Memory Graph (EDMG) and why is it innovative?",
            "<b>Answer:</b> EDMG is our core USP. In traditional companies, decision reasoning is lost when employees leave. EDMG logs every business request, agent reasoning, risk score, human feedback, and outcome into a interconnected Notion database. Future AI agent runs query EDMG so the company continuously learns from past outcomes instead of evaluating every decision from scratch."
        ),
        (
            "Q6: How did you handle Notion API rate limits and offline fallback during development?",
            "<b>Answer:</b> We built a dual-mode service architecture in FastAPI (`notion_service.py`). When valid Notion API credentials are present, it performs live REST API calls to Notion databases. If offline or credentials are not provided, a built-in Smart Sandbox Engine provides simulated Notion responses and page URLs, guaranteeing zero-downtime during live presentations."
        ),
        (
            "Q7: Is the solution scalable for large enterprise organizations?",
            "<b>Answer:</b> Yes. The backend is built with asynchronous Python FastAPI and modular Pydantic schemas. The multi-agent evaluation runs in parallel using `asyncio.gather()`, ensuring fast response times. New specialized department agents (e.g., Legal AI, HR AI, Supply Chain AI) can be added as simple modular plugins."
        ),
        (
            "Q8: What is your technology stack summary?",
            "<b>Answer:</b><br/>• <b>Frontend:</b> React, Tailwind CSS, Vite, Enterpro<br/>• <b>Backend:</b> Python, FastAPI, Uvicorn, Pydantic, Asyncio<br/>• <b>Knowledge & Memory:</b> Notion REST API, Notion MCP, JSON Persistent Storage<br/>• <b>AI & LLM:</b> Azure OpenAI (GPT-4o) / OpenAI<br/>• <b>Integrations:</b> Microsoft Graph API (Teams, Outlook), GitHub API"
        )
    ]

    for q, a in qa_list:
        q_item = Paragraph(f"<b>{q}</b>", question_style)
        a_item = Paragraph(a, answer_style)
        story.append(KeepTogether([q_item, a_item]))

    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=1, color=border_color, spaceAfter=10))

    # Concluding Pitch Summary
    story.append(Paragraph("7. Final Closing Statement for Judges", heading1_style))
    story.append(Paragraph(
        "<i>\"SynapseOS transforms enterprise operations from task automation into intelligent decision orchestration. By combining collaborative AI agents, Notion-powered organizational memory, and human governance, we enable faster, transparent, and continuously learning enterprise decisions. Thank you!\"</i>",
        ParagraphStyle('Closing', parent=body_style, fontName='Helvetica-Oblique', fontSize=10, textColor=primary_color, alignment=TA_CENTER)
    ))

    doc.build(story)
    print(f"PDF generated successfully: {filename}")

if __name__ == "__main__":
    build_pdf()
