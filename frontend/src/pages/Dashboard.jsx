
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext, Link } from "react-router-dom";

import {
    BriefcaseBusiness,
    FolderKanban,
    CheckCircle2,
    ListTodo,
    ArrowRight,
    CalendarDays,
    Clock3,
    Activity,
    CircleAlert,
    TrendingUp,
    RefreshCw
} from "lucide-react";

import { apiRequest } from "../api/api";
import "./dashboard.css";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function extractArray(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.items)) return response.items;

    return [];
}

function parseDate(dateValue) {
    if (!dateValue) return null;

    const value = String(dateValue);

    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? new Date(`${value}T00:00:00`)
        : new Date(value);

    return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(dateValue) {
    const date = parseDate(dateValue);

    if (!date) return "No date";

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function getTimeGreeting() {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) return "Good morning";
    if (hour >= 12 && hour < 17) return "Good afternoon";

    return "Good evening";
}


function getProfessionMessage(jobTitle, userType) {
    const title = (jobTitle || "").toLowerCase().trim();
    const role = (userType || "").toLowerCase().trim();

    // Specific professions must be checked before general categories.
    const professionMessages = [
        // DENTAL FIELD — SEPARATE WELCOMES
        {
    keywords: [
        "dental student",
        "dentistry student",
        "bds student",
        "dental intern"
    ],
    message: "Every smile you help create begins with knowledge, patience and practice. Keep learning, growing and moving closer to becoming the dentist you aspire to be."
},
        {
            keywords: ["dentist", "dental surgeon", "oral dentist"],
            message: "Every healthy smile makes a difference. Keep delivering excellent dental care and making a lasting impact, one patient at a time."
        },
        {
            keywords: ["orthodontist"],
            message: "Every confident smile begins with your expertise. Keep creating healthier, beautifully aligned smiles!"
        },
        {
            keywords: ["endodontist"],
            message: "Your precision helps preserve natural smiles. Keep making a difference through excellent endodontic care!"
        },
        {
            keywords: ["periodontist"],
            message: "Healthy gums are the foundation of healthy smiles. Keep advancing periodontal care with dedication and precision."
        },
        {
            keywords: ["prosthodontist"],
            message: "Your expertise restores function, confidence and smiles. Keep creating meaningful transformations!"
        },
        {
            keywords: ["oral and maxillofacial surgeon", "maxillofacial surgeon"],
            message: "Your skill and precision make a meaningful difference in complex surgical care. Keep moving forward!"
        },
        {
            keywords: ["pedodontist", "pediatric dentist"],
            message: "Building healthy smiles starts young. Keep making dental visits positive and brighter for every child!"
        },
        {
            keywords: ["oral pathologist", "oral pathology"],
            message: "Your knowledge helps uncover the details behind oral diseases. Keep contributing to better diagnosis and care!"
        },

        // MEDICAL STUDENTS
        {
            keywords: ["medical student", "mbbs student", "medical intern", "mbbs intern"],
            message: "Every lecture, clinical posting and patient interaction is shaping your medical journey. Keep learning with curiosity and compassion!"
        },
        {
            keywords: ["nursing student", "bsc nursing student", "gnm student"],
            message: "Every skill you practice prepares you to care for someone who needs you. Keep learning with patience and compassion!"
        },
        {
            keywords: ["pharmacy student", "bpharm student", "pharm d student", "pharmd student"],
            message: "Every concept you master brings you closer to safer and smarter medication care. Keep learning and growing!"
        },
        {
            keywords: ["physiotherapy student", "bpt student", "mpt student"],
            message: "Every movement you understand brings someone closer to recovery. Keep building your knowledge and clinical skills!"
        },
        {
            keywords: ["ayurveda student", "bams student"],
            message: "Keep deepening your understanding of holistic healthcare and traditional medical knowledge. Every step matters!"
        },
        {
            keywords: ["homeopathy student", "bhms student"],
            message: "Every day of study strengthens your healthcare journey. Keep learning, questioning and developing your clinical understanding!"
        },
        {
            keywords: ["veterinary student", "bvsc student"],
            message: "Your learning today prepares you to protect animal health and improve lives. Keep growing as a future veterinary professional!"
        },

        // MEDICAL DOCTORS AND SPECIALISTS
        {
            keywords: ["cardiologist", "cardiology"],
            message: "Every heartbeat matters. Keep advancing cardiovascular care with knowledge, precision and compassion."
        },
        {
            keywords: ["neurologist", "neurology"],
            message: "Your expertise helps make sense of the most complex system in the human body. Keep making a difference in neurological care!"
        },
        {
            keywords: ["neurosurgeon"],
            message: "Precision, knowledge and dedication matter in every procedure. Keep advancing your work in neurosurgical care!"
        },
        {
            keywords: ["orthopedic surgeon", "orthopaedic surgeon", "orthopedist", "orthopaedist"],
            message: "Helping people regain movement and independence is meaningful work. Keep building stronger outcomes for your patients!"
        },
        {
            keywords: ["pediatrician", "paediatrician"],
            message: "Every child deserves a healthier tomorrow. Keep bringing knowledge, patience and compassion to pediatric care!"
        },
        {
            keywords: ["gynecologist", "gynaecologist", "obstetrician"],
            message: "Your care supports women through important stages of life. Keep making every patient interaction count!"
        },
        {
            keywords: ["dermatologist", "dermatology"],
            message: "Healthy skin is more than appearance. Keep combining clinical knowledge and thoughtful care to make a difference!"
        },
        {
            keywords: ["psychiatrist", "psychiatry"],
            message: "Compassionate care can change lives. Keep supporting mental well-being with understanding and dedication!"
        },
        {
            keywords: ["psychologist", "clinical psychologist"],
            message: "Understanding the human mind can make a lasting difference. Keep supporting growth, resilience and well-being!"
        },
        {
            keywords: ["radiologist", "radiology"],
            message: "Every image can reveal an important answer. Keep bringing clarity and precision to medical diagnosis!"
        },
        {
            keywords: ["anesthesiologist", "anaesthesiologist", "anesthetist", "anaesthetist"],
            message: "Your vigilance and expertise help make safe procedures possible. Keep delivering attentive and reliable patient care!"
        },
        {
            keywords: ["oncologist", "oncology"],
            message: "Every step in cancer care matters. Keep combining medical expertise with hope, empathy and dedication!"
        },
        {
            keywords: ["nephrologist", "nephrology"],
            message: "Your work supports one of the body's essential systems. Keep advancing kidney care with precision and compassion!"
        },
        {
            keywords: ["gastroenterologist", "gastroenterology"],
            message: "Your expertise helps patients find answers and better digestive health. Keep making meaningful progress!"
        },
        {
            keywords: ["pulmonologist", "pulmonology"],
            message: "Every breath matters. Keep bringing knowledge and thoughtful care to respiratory health!"
        },
        {
            keywords: ["endocrinologist", "endocrinology"],
            message: "Balance makes a difference in health. Keep advancing endocrine care through knowledge and careful clinical work!"
        },
        {
            keywords: ["urologist", "urology"],
            message: "Your specialized care makes a meaningful difference in patients' quality of life. Keep moving forward!"
        },
        {
            keywords: ["ophthalmologist", "ophthalmology"],
            message: "Helping people protect their vision changes how they experience the world. Keep making every consultation count!"
        },
        {
            keywords: ["ent specialist", "otolaryngologist"],
            message: "Better hearing, breathing and communication improve everyday life. Keep making a difference through specialized care!"
        },
        {
            keywords: ["general physician", "physician", "general medicine", "internal medicine"],
            message: "Every diagnosis and patient interaction is an opportunity to make a difference. Keep delivering thoughtful, patient-centered care!"
        },
        {
            keywords: ["surgeon", "surgery"],
            message: "Skill, preparation and precision define excellent surgical care. Keep striving for the best possible patient outcomes!"
        },

        // OTHER HEALTHCARE PROFESSIONS
        {
            keywords: ["nurse", "nursing staff", "staff nurse"],
            message: "Your dedication brings comfort and care to patients every day. Keep making a difference through every act of nursing!"
        },
        {
            keywords: ["pharmacist", "clinical pharmacist"],
            message: "Your knowledge supports safer medication use and better healthcare decisions. Keep making every prescription count!"
        },
        {
            keywords: ["physiotherapist", "physical therapist"],
            message: "Every recovery journey starts with progress. Keep helping people move better, feel stronger and regain independence!"
        },
        {
            keywords: ["lab technician", "laboratory technician", "medical laboratory", "medical lab technologist", "mlt"],
            message: "Accurate testing supports better medical decisions. Keep bringing precision and care to every laboratory task!"
        },
        {
            keywords: ["radiographer", "radiology technician", "radiologic technologist"],
            message: "Your technical skills help reveal important details in patient care. Keep delivering accuracy and excellence!"
        },
        {
            keywords: ["dietitian", "nutritionist"],
            message: "Better nutrition can transform health. Keep helping people build healthier habits through knowledge and guidance!"
        },
        {
            keywords: ["paramedic", "emergency medical technician", "emt"],
            message: "Your readiness and dedication matter when every moment counts. Keep serving with confidence and compassion!"
        },
        {
            keywords: ["optometrist", "optometry"],
            message: "Clearer vision starts with attentive care. Keep helping people protect and improve their eye health!"
        },
        {
            keywords: ["veterinarian", "veterinary doctor"],
            message: "Your care protects animal health and strengthens the bond between animals and people. Keep making a difference!"
        },

        // NON-MEDICAL PROFESSIONS
        {
            keywords: ["developer", "programmer", "software engineer", "java", "frontend", "backend"],
            message: "Ready to turn your ideas into working solutions? Let's build something great today."
        },
        {
            keywords: ["project manager", "project coordinator"],
            message: "Let's keep your projects moving forward and turn plans into progress."
        },
        {
            keywords: ["team lead", "technical lead", "engineering manager"],
            message: "Great teams build great things. Let's make today productive."
        },
        {
            keywords: ["data analyst", "business analyst", "data scientist"],
            message: "Ready to turn information into insights and make meaningful progress?"
        },
        {
            keywords: ["designer", "ui", "ux", "graphic designer"],
            message: "Ready to bring your creative ideas to life? Let's create something amazing."
        },
        {
            keywords: ["tester", "qa", "quality assurance"],
            message: "Let's make progress, improve quality and get things done."
        },
        {
            keywords: ["student", "intern"],
            message: "Every small step brings you closer to your goals. Let's make today count."
        },
        {
            keywords: ["freelancer", "consultant"],
            message: "Ready to make progress on your next assignment? Let's get things done."
        },
        {
            keywords: ["teacher", "educator", "trainer", "professor"],
            message: "Keep inspiring, learning and making a difference. Let's make today productive."
        },
        {
            keywords: ["founder", "entrepreneur", "business owner"],
            message: "Every great idea starts with action. Let's move your goals forward."
        }
    ];

    const matchedProfession = professionMessages.find(item =>
        item.keywords.some(keyword => title.includes(keyword))
    );

    if (matchedProfession) return matchedProfession.message;

    if (role.includes("student")) {
        return "Every small step brings you closer to your goals. Let's make today count.";
    }

    if (role.includes("freelancer")) {
        return "Ready to make progress on your next assignment? Let's get things done.";
    }

    if (role.includes("manager")) {
        return "Let's organize your work, support your team and achieve your goals.";
    }

    if (role.includes("founder")) {
        return "Let's turn your plans into progress and move your goals forward.";
    }

    if (role.includes("educator")) {
        return "Keep learning, inspiring and making progress every day.";
    }

    return "Your goals deserve progress. Let's make today productive and meaningful.";
}


function normalizeStatus(status) {
    return (status || "").toUpperCase().replaceAll(" ", "_");
}

function isCompleted(status) {
    return normalizeStatus(status) === "COMPLETED";
}

function isInProgress(status) {
    return normalizeStatus(status) === "IN_PROGRESS";
}

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

function Dashboard() {

    const { user } = useOutletContext() || {};
    const navigate = useNavigate();

    const [workspaces, setWorkspaces] = useState([]);
    const [projects, setProjects] = useState([]);
    const [activities, setActivities] = useState([]);
    const [tasks, setTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // --------------------------------------------------
    // FETCH DASHBOARD DATA
    // --------------------------------------------------

    const fetchDashboardData = useCallback(async () => {

        try {
            setLoading(true);
            setError("");

            // Fetch all dashboard data in parallel.

            const [
                workspaceResponse,
                projectResponse,
                taskResponse,
                activityResponse
            ] = await Promise.all([
                apiRequest("/api/workspaces"),
                apiRequest("/api/projects"),
                apiRequest("/api/tasks"),
                apiRequest("/api/activities")
            ]);

            const workspaceData = extractArray(workspaceResponse);
            const projectData = extractArray(projectResponse);
            const taskData = extractArray(taskResponse);
            const activityData = extractArray(activityResponse);

            setWorkspaces(workspaceData);
            setProjects(projectData);
            setTasks(taskData);
            setActivities(activityData);

        } catch (err) {

            console.error("Dashboard loading error:", err);

            setError(
                err?.message ||
                "Unable to load dashboard information. Please try again."
            );

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // --------------------------------------------------
    // TASK STATISTICS
    // --------------------------------------------------

    const completedTasks = useMemo(
        () => tasks.filter(task => isCompleted(task.status)),
        [tasks]
    );

    const inProgressTasks = useMemo(
        () => tasks.filter(task => isInProgress(task.status)),
        [tasks]
    );

    const todoTasks = useMemo(
        () => tasks.filter(
            task => normalizeStatus(task.status) === "TODO"
        ),
        [tasks]
    );

    const completionPercentage = tasks.length
        ? Math.round((completedTasks.length / tasks.length) * 100)
        : 0;

    // --------------------------------------------------
    // PROJECT PROGRESS
    // --------------------------------------------------

    const projectProgress = useMemo(() => {

        const taskMap = new Map();

        tasks.forEach(task => {

            const projectId = Number(task.projectId);

            if (!projectId) return;

            if (!taskMap.has(projectId)) {
                taskMap.set(projectId, []);
            }

            taskMap.get(projectId).push(task);
        });

        return projects.map(project => {

            const projectTasks =
                taskMap.get(Number(project.projectId)) || [];

            const completed = projectTasks.filter(
                task => isCompleted(task.status)
            ).length;

            const progress = projectTasks.length
                ? Math.round((completed / projectTasks.length) * 100)
                : 0;

            return {
                ...project,
                totalTasks: projectTasks.length,
                completedTasks: completed,
                progress: Math.min(100, Math.max(0, progress))
            };
        });

    }, [projects, tasks]);

    // --------------------------------------------------
    // RECENT ACTIVITIES
    // --------------------------------------------------

    const recentActivities = useMemo(() => {

        return [...activities]
            .sort((a, b) => {

                const dateA = parseDate(a.activityDate)?.getTime() || 0;
                const dateB = parseDate(b.activityDate)?.getTime() || 0;

                return dateB - dateA;
            })
            .slice(0, 4);

    }, [activities]);

    // --------------------------------------------------
    // LINKS
    // --------------------------------------------------

    // Workspace items open inside their workspace, the rest in the main pages.
    const projectPath = (projectId) => {
        const project = projects.find(
            item => Number(item.projectId) === Number(projectId)
        );

        return project?.workspaceId
            ? `/dashboard/workspaces/${project.workspaceId}/projects/${projectId}`
            : `/dashboard/projects/${projectId}`;
    };

    const activityPath = (activity) => {
        const base = activity.workspaceId
            ? `/dashboard/workspaces/${activity.workspaceId}`
            : "/dashboard";

        return `${base}/daily-logs?date=${activity.activityDate}`;
    };

    // --------------------------------------------------
    // DEADLINES
    // --------------------------------------------------

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadlines = useMemo(() => {

        const taskDeadlines = tasks
            .filter(task =>
                task.dueDate &&
                !isCompleted(task.status)
            )
            .map(task => ({
                id: `task-${task.taskId}`,
                title: task.taskTitle,
                type: "Task",
                date: task.dueDate,
                projectId: task.projectId
            }));

        const projectDeadlines = projects
            .filter(project =>
                project.dueDate &&
                normalizeStatus(project.status) !== "COMPLETED"
            )
            .map(project => ({
                id: `project-${project.projectId}`,
                title: project.projectName,
                type: "Project",
                date: project.dueDate,
                projectId: project.projectId
            }));

        return [...taskDeadlines, ...projectDeadlines]
            .filter(item => parseDate(item.date))
            .sort((a, b) =>
                parseDate(a.date).getTime() -
                parseDate(b.date).getTime()
            )
            .slice(0, 5);

    }, [tasks, projects]);

    // --------------------------------------------------
    // USER INFORMATION
    // --------------------------------------------------

    const firstName = user?.firstName || "there";
    const greeting = getTimeGreeting();

    const professionMessage = getProfessionMessage(
        user?.jobTitle,
        user?.userType
    );

    // --------------------------------------------------
    // LOADING STATE
    // --------------------------------------------------

    if (loading) {

        return (
            <div className="dashboard-page">
                <div className="dashboard-loading">
                    <RefreshCw
                        size={25}
                        className="dashboard-spinner"
                    />
                    <p>Preparing your workspace...</p>
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // ERROR STATE
    // --------------------------------------------------

    if (error) {

        return (
            <div className="dashboard-page">
                <div className="dashboard-error">
                    <CircleAlert size={22} />

                    <p>{error}</p>

                    <button onClick={fetchDashboardData}>
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    // --------------------------------------------------
    // DASHBOARD UI
    // --------------------------------------------------

    return (

        <section className="dashboard-page">

            {/* WELCOME */}

            <div className="dashboard-welcome">

                <div>
                    <span className="dashboard-eyebrow">
                        YOUR WORKSPACE
                    </span>

                    <h1>
                        {greeting}, {firstName}! <span>👋</span>
                    </h1>

                    <p>{professionMessage}</p>
                </div>

                <div className="dashboard-date">
                    <CalendarDays size={17} />

                    {new Date().toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    })}
                </div>

            </div>

            {/* STATISTICS */}

            <div className="dashboard-stats">

                <Link to="/dashboard/workspaces" className="dashboard-stat-card dashboard-stat-link">
                    <div className="dashboard-stat-icon">
                        <BriefcaseBusiness size={21} />
                    </div>

                    <div>
                        <span>Workspaces</span>
                        <strong>{workspaces.length}</strong>
                    </div>
                </Link>

                <Link to="/dashboard/projects" className="dashboard-stat-card dashboard-stat-link">
                    <div className="dashboard-stat-icon">
                        <FolderKanban size={21} />
                    </div>

                    <div>
                        <span>Total Projects</span>
                        <strong>{projects.length}</strong>
                    </div>
                </Link>

                <Link to="/dashboard/tasks" className="dashboard-stat-card dashboard-stat-link">
                    <div className="dashboard-stat-icon">
                        <ListTodo size={21} />
                    </div>

                    <div>
                        <span>Total Tasks</span>
                        <strong>{tasks.length}</strong>
                    </div>
                </Link>

                <Link to="/dashboard/tasks?status=COMPLETED" className="dashboard-stat-card dashboard-stat-link">
                    <div className="dashboard-stat-icon">
                        <CheckCircle2 size={21} />
                    </div>

                    <div>
                        <span>Completed Tasks</span>
                        <strong>{completedTasks.length}</strong>
                    </div>
                </Link>

            </div>

            {/* MAIN GRID */}

            <div className="dashboard-main-grid">

                {/* PROJECT PROGRESS */}

                <div className="dashboard-panel dashboard-project-panel">

                    <div className="dashboard-panel-header">

                        <div>
                            <span className="dashboard-section-label">
                                YOUR WORK
                            </span>

                            <h2>Project Progress</h2>
                        </div>

                        <button
                            className="dashboard-text-btn"
                            onClick={() => navigate("/dashboard/projects")}
                        >
                            View all <ArrowRight size={15} />
                        </button>

                    </div>

                    {projectProgress.length === 0 ? (

                        <div className="dashboard-empty">
                            <FolderKanban size={30} />

                            <h3>No projects yet</h3>

                            <p>
                                Create your first project to start tracking progress.
                            </p>
                        </div>

                    ) : (

                        <div className="dashboard-project-list">

                            {projectProgress.slice(0, 5).map(project => (

                                <Link
                                    to={projectPath(project.projectId)}
                                    className="dashboard-project-item dashboard-item-link"
                                    key={project.projectId}
                                >

                                    <div className="dashboard-project-info">

                                        <div>
                                            <h3>{project.projectName}</h3>

                                            <span>
                                                {project.totalTasks === 0
                                                    ? "No tasks yet"
                                                    : `${project.completedTasks} of ${project.totalTasks} tasks completed`
                                                }
                                            </span>
                                        </div>

                                        <strong>
                                            {project.totalTasks === 0
                                                ? "—"
                                                : `${project.progress}%`
                                            }
                                        </strong>

                                    </div>

                                    <div className="dashboard-progress-track">

                                        <div
                                            className="dashboard-progress-fill"
                                            style={{
                                                width: `${project.progress}%`
                                            }}
                                        />

                                    </div>

                                </Link>

                            ))}

                        </div>

                    )}

                </div>

                {/* TASK OVERVIEW */}

                <div className="dashboard-panel dashboard-task-panel">

                    <div className="dashboard-panel-header">

                        <div>
                            <span className="dashboard-section-label">
                                TASK SUMMARY
                            </span>

                            <h2>Task Overview</h2>
                        </div>

                        <Link
                            to="/dashboard/tasks"
                            className="dashboard-icon-btn"
                            aria-label="View tasks"
                        >
                            <ArrowRight size={18} />
                        </Link>

                    </div>

                    <div className="dashboard-completion">

                        <div
                            className="dashboard-completion-circle"
                            style={{
                                "--completion": `${completionPercentage}%`
                            }}
                        >

                            <div>
                                <strong>{completionPercentage}%</strong>
                                <span>Completed</span>
                            </div>

                        </div>

                    </div>

                    <div className="dashboard-task-breakdown">

                        <div>
                            <span className="dashboard-task-dot todo-dot" />
                            <span>To Do</span>
                            <strong>{todoTasks.length}</strong>
                        </div>

                        <div>
                            <span className="dashboard-task-dot progress-dot" />
                            <span>In Progress</span>
                            <strong>{inProgressTasks.length}</strong>
                        </div>

                        <div>
                            <span className="dashboard-task-dot completed-dot" />
                            <span>Completed</span>
                            <strong>{completedTasks.length}</strong>
                        </div>

                    </div>

                </div>

                {/* RECENT ACTIVITY */}

                <div className="dashboard-panel dashboard-activity-panel">

                    <div className="dashboard-panel-header">

                        <div>
                            <span className="dashboard-section-label">
                                YOUR JOURNEY
                            </span>

                            <h2>Recent Activity</h2>
                        </div>

                    </div>

                    {recentActivities.length === 0 ? (

                        <div className="dashboard-empty dashboard-small-empty">
                            <Activity size={27} />
                            <p>Your daily logs will appear here.</p>
                        </div>

                    ) : (

                        <div className="dashboard-activity-list">

                            {recentActivities.map(activity => (

                                <Link
                                    to={activityPath(activity)}
                                    className="dashboard-activity-item dashboard-item-link"
                                    key={activity.activityId}
                                >

                                    <div className="dashboard-activity-icon">
                                        <Activity size={17} />
                                    </div>

                                    <div>
                                        <h3>{activity.title}</h3>

                                        <p>
                                            {activity.description ||
                                                "Daily activity recorded"}
                                        </p>

                                        <span>
                                            {formatDate(activity.activityDate)}
                                        </span>
                                    </div>

                                </Link>

                            ))}

                        </div>

                    )}

                </div>

                {/* UPCOMING DEADLINES */}

                <div className="dashboard-panel dashboard-deadline-panel">

                    <div className="dashboard-panel-header">

                        <div>
                            <span className="dashboard-section-label">
                                STAY ON TRACK
                            </span>

                            <h2>Upcoming Deadlines</h2>
                        </div>

                        <Clock3
                            size={19}
                            className="dashboard-muted-icon"
                        />

                    </div>

                    {deadlines.length === 0 ? (

                        <div className="dashboard-empty dashboard-small-empty">
                            <CalendarDays size={27} />
                            <p>No upcoming deadlines.</p>
                        </div>

                    ) : (

                        <div className="dashboard-deadline-list">

                            {deadlines.map(item => {

                                const deadlineDate = parseDate(item.date);
                                const overdue = deadlineDate < today;

                                return (

                                    <Link
                                        to={projectPath(item.projectId)}
                                        className="dashboard-deadline-item dashboard-item-link"
                                        key={item.id}
                                    >

                                        <div className="dashboard-deadline-icon">

                                            {overdue
                                                ? <CircleAlert size={17} />
                                                : <CalendarDays size={17} />
                                            }

                                        </div>

                                        <div className="dashboard-deadline-info">

                                            <h3>{item.title}</h3>

                                            <span>
                                                {item.type} · {formatDate(item.date)}
                                            </span>

                                        </div>

                                        <span className={
                                            overdue
                                                ? "dashboard-deadline-status overdue"
                                                : "dashboard-deadline-status"
                                        }>
                                            {overdue ? "Overdue" : "Upcoming"}
                                        </span>

                                    </Link>

                                );

                            })}

                        </div>

                    )}

                </div>

            </div>

            {/* BOTTOM SUMMARY */}

            <div className="dashboard-bottom-summary">

                <div className="dashboard-summary-icon">
                    <TrendingUp size={22} />
                </div>

                <div>
                    <h3>Keep the momentum going!</h3>

                    <p>
                        You've completed {completedTasks.length} out of {tasks.length} tasks.
                        Every completed task brings you one step closer to your goals.
                    </p>
                </div>

                <Link
                    to="/dashboard/tasks"
                    className="dashboard-manage-tasks-btn"
                >
                    Manage Tasks <ArrowRight size={16} />
                </Link>

            </div>

        </section>
    );
}

export default Dashboard;
