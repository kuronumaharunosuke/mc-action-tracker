    import { useState, useCallback, useMemo } from "react";

    const AREAS = [
    { id: "icx", name: "ICX", color: "#3B82F6", icon: "🌏" },
    { id: "ogx", name: "OGX", color: "#10B981", icon: "✈️" },
    { id: "tm", name: "TM", color: "#8B5CF6", icon: "👥" },
    { id: "od", name: "OD", color: "#F59E0B", icon: "📊" },
    { id: "gyd", name: "GYD", color: "#EF4444", icon: "🎯" },
    { id: "orm", name: "ORM", color: "#EC4899", icon: "🛡️" },
    { id: "bim", name: "BIM", color: "#06B6D4", icon: "💻" },
    { id: "fin", name: "Finance", color: "#84CC16", icon: "💰" },
    ];

    const STATUS_OPTIONS = ["Not Started", "WIP", "DONE", "Withdraw", "Blocked"];
    const STATUS_COLORS = {
    "Not Started": { bg: "#F3F4F6", text: "#6B7280", dot: "#9CA3AF" },
    WIP: { bg: "#DBEAFE", text: "#1D4ED8", dot: "#3B82F6" },
    DONE: { bg: "#D1FAE5", text: "#065F46", dot: "#10B981" },
    Withdraw: { bg: "#FEE2E2", text: "#991B1B", dot: "#EF4444" },
    Blocked: { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B" },
    };

    const PRIORITY_OPTIONS = ["High", "Middle", "Low"];
    const PRIORITY_COLORS = {
    High: "#EF4444",
    Middle: "#F59E0B",
    Low: "#6B7280",
    };

    const MONTHS = [
    { key: "aug", label: "Aug", weeks: 4 },
    { key: "sep", label: "Sep", weeks: 4 },
    { key: "oct", label: "Oct", weeks: 5 },
    { key: "nov", label: "Nov", weeks: 4 },
    { key: "dec", label: "Dec", weeks: 4 },
    { key: "jan", label: "Jan", weeks: 5 },
    { key: "feb", label: "Feb", weeks: 4 },
    { key: "mar", label: "Mar", weeks: 4 },
    ];
    const TOTAL_WEEKS = MONTHS.reduce((s, m) => s + m.weeks, 0);

    function generateId() {
    return Math.random().toString(36).substr(2, 9);
    }

    function createEmptyKPI(areaId, order) {
    return {
        id: generateId(),
        areaId,
        order,
        name: "",
        targetNum: "",
        achievedNum: "",
        priority: "Middle",
        responsible: "",
        weeklyMilestones: Array(TOTAL_WEEKS).fill(""),
        weeklyAchieved: Array(TOTAL_WEEKS).fill(null),
    };
    }

    function createEmptyTask(kpiId, areaId) {
    return {
        id: generateId(),
        kpiId,
        areaId,
        category: "",
        name: "",
        responsible: "",
        supervisor: "",
        startWeek: null,
        endWeek: null,
        status: "Not Started",
    };
    }

    function initData() {
    const kpis = {};
    const tasks = {};
    AREAS.forEach((a) => {
        kpis[a.id] = Array.from({ length: 6 }, (_, i) =>
        createEmptyKPI(a.id, i + 1)
        );
        tasks[a.id] = [];
    });
    return { kpis, tasks };
    }

    /* ───────── tiny reusable bits ───────── */

    function Badge({ children, bg, color }) {
    return (
        <span
        style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "2px 8px",
            borderRadius: 9999,
            fontSize: 11,
            fontWeight: 600,
            background: bg,
            color,
            whiteSpace: "nowrap",
        }}
        >
        {children}
        </span>
    );
    }

    function ProgressBar({ value, color, height = 6, showLabel = false }) {
    const pct = Math.min(100, Math.max(0, value || 0));
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
        <div
            style={{
            flex: 1,
            height,
            borderRadius: height,
            background: "#E5E7EB",
            overflow: "hidden",
            }}
        >
            <div
            style={{
                width: `${pct}%`,
                height: "100%",
                borderRadius: height,
                background: color || "#3B82F6",
                transition: "width .3s",
            }}
            />
        </div>
        {showLabel && (
            <span style={{ fontSize: 11, fontWeight: 600, color: "#374151", minWidth: 36, textAlign: "right" }}>
            {pct.toFixed(0)}%
            </span>
        )}
        </div>
    );
    }

    function IconBtn({ onClick, children, title, active, size = 28 }) {
    return (
        <button
        onClick={onClick}
        title={title}
        style={{
            width: size,
            height: size,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 14,
            background: active ? "#DBEAFE" : "transparent",
            color: active ? "#1D4ED8" : "#6B7280",
            transition: "all .15s",
        }}
        onMouseEnter={(e) => {
            if (!active) e.currentTarget.style.background = "#F3F4F6";
        }}
        onMouseLeave={(e) => {
            if (!active) e.currentTarget.style.background = "transparent";
        }}
        >
        {children}
        </button>
    );
    }

    /* ───────── DASHBOARD ───────── */

    function Dashboard({ data, onSelectArea }) {
    const areaStats = AREAS.map((area) => {
        const kpis = data.kpis[area.id] || [];
        const areaTasks = data.tasks[area.id] || [];
        const totalTasks = areaTasks.length;
        const doneTasks = areaTasks.filter((t) => t.status === "DONE").length;
        const wipTasks = areaTasks.filter((t) => t.status === "WIP").length;
        const blockedTasks = areaTasks.filter((t) => t.status === "Blocked").length;
        const filledKpis = kpis.filter((k) => k.name).length;
        const pct = totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0;
        return { ...area, totalTasks, doneTasks, wipTasks, blockedTasks, filledKpis, pct, kpis };
    });

    const totalTasks = areaStats.reduce((s, a) => s + a.totalTasks, 0);
    const totalDone = areaStats.reduce((s, a) => s + a.doneTasks, 0);
    const totalWip = areaStats.reduce((s, a) => s + a.wipTasks, 0);
    const overallPct = totalTasks > 0 ? (totalDone / totalTasks) * 100 : 0;

    return (
        <div style={{ padding: "0 4px" }}>
        {/* summary cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: 20 }}>
            {[
            { label: "Total Tasks", value: totalTasks, color: "#3B82F6" },
            { label: "Completed", value: totalDone, color: "#10B981" },
            { label: "In Progress", value: totalWip, color: "#F59E0B" },
            { label: "Overall", value: `${overallPct.toFixed(0)}%`, color: "#8B5CF6" },
            ].map((c) => (
            <div
                key={c.label}
                style={{
                background: "#fff",
                borderRadius: 10,
                padding: "14px 16px",
                border: "1px solid #E5E7EB",
                }}
            >
                <div style={{ fontSize: 11, color: "#6B7280", marginBottom: 4 }}>{c.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: c.color }}>{c.value}</div>
            </div>
            ))}
        </div>

        {/* area cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
            {areaStats.map((a) => (
            <div
                key={a.id}
                onClick={() => onSelectArea(a.id)}
                style={{
                background: "#fff",
                borderRadius: 12,
                padding: 16,
                border: "1px solid #E5E7EB",
                cursor: "pointer",
                transition: "box-shadow .2s, transform .15s",
                }}
                onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,.08)";
                e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "none";
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 20 }}>{a.icon}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>{a.name}</span>
                <span style={{ marginLeft: "auto", fontSize: 11, color: "#9CA3AF" }}>
                    {a.filledKpis} KPIs
                </span>
                </div>
                <ProgressBar value={a.pct} color={a.color} height={6} showLabel />
                <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                <Badge bg={STATUS_COLORS.DONE.bg} color={STATUS_COLORS.DONE.text}>
                    ✓ {a.doneTasks}
                </Badge>
                <Badge bg={STATUS_COLORS.WIP.bg} color={STATUS_COLORS.WIP.text}>
                    ↻ {a.wipTasks}
                </Badge>
                {a.blockedTasks > 0 && (
                    <Badge bg={STATUS_COLORS.Blocked.bg} color={STATUS_COLORS.Blocked.text}>
                    ⚠ {a.blockedTasks}
                    </Badge>
                )}
                <Badge bg="#F3F4F6" color="#6B7280">
                    Σ {a.totalTasks}
                </Badge>
                </div>
            </div>
            ))}
        </div>
        </div>
    );
    }

    /* ───────── AREA VIEW ───────── */

    function EditableCell({ value, onChange, placeholder, style, type = "text", multiline }) {
    if (multiline) {
        return (
        <textarea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={1}
            style={{
            border: "none",
            background: "transparent",
            fontSize: 12,
            padding: "2px 4px",
            width: "100%",
            resize: "none",
            outline: "none",
            fontFamily: "inherit",
            ...style,
            }}
        />
        );
    }
    return (
        <input
        type={type}
        value={value || ""}
        onChange={(e) => onChange(type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)}
        placeholder={placeholder}
        style={{
            border: "none",
            background: "transparent",
            fontSize: 12,
            padding: "2px 4px",
            width: "100%",
            outline: "none",
            fontFamily: "inherit",
            ...style,
        }}
        />
    );
    }

    function SelectCell({ value, options, onChange, colorMap }) {
    const c = colorMap?.[value];
    return (
        <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
            border: "none",
            background: c?.bg || "transparent",
            color: c?.text || "#374151",
            fontSize: 11,
            fontWeight: 600,
            padding: "2px 4px",
            borderRadius: 4,
            cursor: "pointer",
            outline: "none",
            width: "100%",
        }}
        >
        {options.map((o) => (
            <option key={o} value={o}>
            {o}
            </option>
        ))}
        </select>
    );
    }

    function GanttBar({ startWeek, endWeek, totalWeeks, color, status }) {
    if (startWeek == null || endWeek == null) return null;
    const s = Math.max(0, Math.min(startWeek, totalWeeks - 1));
    const e = Math.max(s, Math.min(endWeek, totalWeeks - 1));
    const left = `${(s / totalWeeks) * 100}%`;
    const width = `${(((e - s + 1) / totalWeeks) * 100)}%`;
    const opacity = status === "DONE" ? 0.5 : status === "Withdraw" ? 0.25 : 1;
    return (
        <div style={{ position: "relative", height: 14, width: "100%" }}>
        <div
            style={{
            position: "absolute",
            left,
            width,
            height: "100%",
            borderRadius: 3,
            background: color,
            opacity,
            transition: "all .2s",
            }}
        />
        </div>
    );
    }

    function KPISection({ kpi, tasks, area, onUpdateKPI, onUpdateTask, onAddTask, onDeleteTask }) {
    const [expanded, setExpanded] = useState(true);
    const achievedPct =
        kpi.targetNum && kpi.achievedNum
        ? ((Number(kpi.achievedNum) / Number(kpi.targetNum)) * 100).toFixed(1)
        : null;

    const kpiTasks = tasks.filter((t) => t.kpiId === kpi.id);
    const donePct =
        kpiTasks.length > 0
        ? (kpiTasks.filter((t) => t.status === "DONE").length / kpiTasks.length) * 100
        : 0;

    return (
        <div
        style={{
            background: "#fff",
            borderRadius: 10,
            border: "1px solid #E5E7EB",
            marginBottom: 12,
            overflow: "hidden",
        }}
        >
        {/* KPI header */}
        <div
            style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 14px",
            borderBottom: expanded ? "1px solid #F3F4F6" : "none",
            background: "#FAFAFA",
            cursor: "pointer",
            }}
            onClick={() => setExpanded(!expanded)}
        >
            <span style={{ fontSize: 10, color: "#9CA3AF", transform: expanded ? "rotate(90deg)" : "none", transition: ".15s" }}>
            ▶
            </span>
            <span
            style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                background: area.color + "18",
                color: area.color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 700,
                flexShrink: 0,
            }}
            >
            {kpi.order}
            </span>
            <div style={{ flex: 1, minWidth: 0 }} onClick={(e) => e.stopPropagation()}>
            <EditableCell
                value={kpi.name}
                onChange={(v) => onUpdateKPI({ ...kpi, name: v })}
                placeholder="KPI name..."
                style={{ fontWeight: 600, fontSize: 13 }}
            />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                <span style={{ fontSize: 10, color: "#9CA3AF" }}>T:</span>
                <EditableCell
                value={kpi.targetNum}
                onChange={(v) => onUpdateKPI({ ...kpi, targetNum: v })}
                placeholder="—"
                type="number"
                style={{ width: 44, textAlign: "center", fontWeight: 600 }}
                />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                <span style={{ fontSize: 10, color: "#9CA3AF" }}>A:</span>
                <EditableCell
                value={kpi.achievedNum}
                onChange={(v) => onUpdateKPI({ ...kpi, achievedNum: v })}
                placeholder="—"
                type="number"
                style={{ width: 44, textAlign: "center", fontWeight: 600 }}
                />
            </div>
            {achievedPct !== null && (
                <Badge
                bg={Number(achievedPct) >= 100 ? "#D1FAE5" : Number(achievedPct) >= 50 ? "#DBEAFE" : "#FEE2E2"}
                color={Number(achievedPct) >= 100 ? "#065F46" : Number(achievedPct) >= 50 ? "#1D4ED8" : "#991B1B"}
                >
                {achievedPct}%
                </Badge>
            )}
            <select
                value={kpi.priority}
                onChange={(e) => onUpdateKPI({ ...kpi, priority: e.target.value })}
                style={{
                border: "none",
                background: "transparent",
                fontSize: 11,
                fontWeight: 600,
                color: PRIORITY_COLORS[kpi.priority],
                cursor: "pointer",
                outline: "none",
                }}
            >
                {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
                ))}
            </select>
            </div>
        </div>

        {expanded && (
            <div>
            {/* milestone timeline */}
            <div style={{ padding: "6px 14px", borderBottom: "1px solid #F3F4F6" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>
                <span style={{ fontSize: 10, color: "#9CA3AF", minWidth: 60 }}>Milestones</span>
                <div style={{ flex: 1, display: "flex" }}>
                    {MONTHS.map((m) => (
                    <div
                        key={m.key}
                        style={{
                        flex: m.weeks,
                        textAlign: "center",
                        fontSize: 9,
                        color: "#9CA3AF",
                        borderLeft: "1px solid #F3F4F6",
                        }}
                    >
                        {m.label}
                    </div>
                    ))}
                </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 10, color: "#9CA3AF", minWidth: 60 }}>Progress</span>
                <div style={{ flex: 1 }}>
                    <ProgressBar value={donePct} color={area.color} height={4} />
                </div>
                <span style={{ fontSize: 10, color: "#6B7280", minWidth: 30, textAlign: "right" }}>
                    {donePct.toFixed(0)}%
                </span>
                </div>
            </div>

            {/* task table */}
            <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                    <tr style={{ background: "#F9FAFB" }}>
                    {["Category", "Task", "Res", "Sup", "Start", "End", "Status", "Timeline"].map((h) => (
                        <th
                        key={h}
                        style={{
                            padding: "6px 8px",
                            textAlign: "left",
                            fontSize: 10,
                            fontWeight: 600,
                            color: "#9CA3AF",
                            textTransform: "uppercase",
                            letterSpacing: ".5px",
                            borderBottom: "1px solid #F3F4F6",
                            whiteSpace: "nowrap",
                        }}
                        >
                        {h}
                        </th>
                    ))}
                    <th style={{ width: 28, borderBottom: "1px solid #F3F4F6" }} />
                    </tr>
                </thead>
                <tbody>
                    {kpiTasks.map((task) => (
                    <tr
                        key={task.id}
                        style={{ borderBottom: "1px solid #F9FAFB" }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = "#FAFBFF")}
                        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                        <td style={{ padding: "4px 8px", width: 100 }}>
                        <EditableCell
                            value={task.category}
                            onChange={(v) => onUpdateTask({ ...task, category: v })}
                            placeholder="category"
                        />
                        </td>
                        <td style={{ padding: "4px 8px", minWidth: 160 }}>
                        <EditableCell
                            value={task.name}
                            onChange={(v) => onUpdateTask({ ...task, name: v })}
                            placeholder="task name"
                            style={{ fontWeight: 500 }}
                        />
                        </td>
                        <td style={{ padding: "4px 8px", width: 70 }}>
                        <EditableCell
                            value={task.responsible}
                            onChange={(v) => onUpdateTask({ ...task, responsible: v })}
                            placeholder="res"
                        />
                        </td>
                        <td style={{ padding: "4px 8px", width: 70 }}>
                        <EditableCell
                            value={task.supervisor}
                            onChange={(v) => onUpdateTask({ ...task, supervisor: v })}
                            placeholder="sup"
                        />
                        </td>
                        <td style={{ padding: "4px 8px", width: 44 }}>
                        <EditableCell
                            value={task.startWeek}
                            onChange={(v) => onUpdateTask({ ...task, startWeek: v === "" ? null : Number(v) })}
                            placeholder="wk"
                            type="number"
                            style={{ width: 36, textAlign: "center" }}
                        />
                        </td>
                        <td style={{ padding: "4px 8px", width: 44 }}>
                        <EditableCell
                            value={task.endWeek}
                            onChange={(v) => onUpdateTask({ ...task, endWeek: v === "" ? null : Number(v) })}
                            placeholder="wk"
                            type="number"
                            style={{ width: 36, textAlign: "center" }}
                        />
                        </td>
                        <td style={{ padding: "4px 8px", width: 90 }}>
                        <SelectCell
                            value={task.status}
                            options={STATUS_OPTIONS}
                            onChange={(v) => onUpdateTask({ ...task, status: v })}
                            colorMap={STATUS_COLORS}
                        />
                        </td>
                        <td style={{ padding: "4px 8px", width: 140 }}>
                        <GanttBar
                            startWeek={task.startWeek}
                            endWeek={task.endWeek}
                            totalWeeks={TOTAL_WEEKS}
                            color={area.color}
                            status={task.status}
                        />
                        </td>
                        <td style={{ padding: "2px 4px", width: 28 }}>
                        <IconBtn onClick={() => onDeleteTask(task.id)} title="Delete" size={22}>
                            ×
                        </IconBtn>
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>

            {/* add task button */}
            <div style={{ padding: "6px 14px" }}>
                <button
                onClick={() => onAddTask(kpi.id)}
                style={{
                    border: "1px dashed #D1D5DB",
                    background: "transparent",
                    borderRadius: 6,
                    padding: "4px 12px",
                    fontSize: 11,
                    color: "#9CA3AF",
                    cursor: "pointer",
                    width: "100%",
                    transition: "all .15s",
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = area.color;
                    e.currentTarget.style.color = area.color;
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#D1D5DB";
                    e.currentTarget.style.color = "#9CA3AF";
                }}
                >
                + Add Task
                </button>
            </div>
            </div>
        )}
        </div>
    );
    }

    function AreaView({ areaId, data, setData }) {
    const area = AREAS.find((a) => a.id === areaId);
    const kpis = data.kpis[areaId] || [];
    const tasks = data.tasks[areaId] || [];
    const [statusFilter, setStatusFilter] = useState("All");

    const filteredTasks = statusFilter === "All" ? tasks : tasks.filter((t) => t.status === statusFilter);

    const onUpdateKPI = useCallback(
        (updated) => {
        setData((prev) => ({
            ...prev,
            kpis: {
            ...prev.kpis,
            [areaId]: prev.kpis[areaId].map((k) => (k.id === updated.id ? updated : k)),
            },
        }));
        },
        [areaId, setData]
    );

    const onUpdateTask = useCallback(
        (updated) => {
        setData((prev) => ({
            ...prev,
            tasks: {
            ...prev.tasks,
            [areaId]: prev.tasks[areaId].map((t) => (t.id === updated.id ? updated : t)),
            },
        }));
        },
        [areaId, setData]
    );

    const onAddTask = useCallback(
        (kpiId) => {
        setData((prev) => ({
            ...prev,
            tasks: {
            ...prev.tasks,
            [areaId]: [...prev.tasks[areaId], createEmptyTask(kpiId, areaId)],
            },
        }));
        },
        [areaId, setData]
    );

    const onDeleteTask = useCallback(
        (taskId) => {
        setData((prev) => ({
            ...prev,
            tasks: {
            ...prev.tasks,
            [areaId]: prev.tasks[areaId].filter((t) => t.id !== taskId),
            },
        }));
        },
        [areaId, setData]
    );

    const onAddKPI = useCallback(() => {
        setData((prev) => ({
        ...prev,
        kpis: {
            ...prev.kpis,
            [areaId]: [...prev.kpis[areaId], createEmptyKPI(areaId, prev.kpis[areaId].length + 1)],
        },
        }));
    }, [areaId, setData]);

    // area summary
    const totalT = tasks.length;
    const doneT = tasks.filter((t) => t.status === "DONE").length;
    const wipT = tasks.filter((t) => t.status === "WIP").length;

    return (
        <div>
        {/* area header stats */}
        <div
            style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 14,
            alignItems: "center",
            }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 22 }}>{area.icon}</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>{area.name}</span>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
            {["All", ...STATUS_OPTIONS].map((s) => (
                <button
                key={s}
                onClick={() => setStatusFilter(s)}
                style={{
                    padding: "3px 10px",
                    borderRadius: 6,
                    border: "1px solid",
                    borderColor: statusFilter === s ? area.color : "#E5E7EB",
                    background: statusFilter === s ? area.color + "12" : "#fff",
                    color: statusFilter === s ? area.color : "#6B7280",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                }}
                >
                {s} {s === "All" ? `(${totalT})` : `(${tasks.filter((t) => t.status === s).length})`}
                </button>
            ))}
            </div>
        </div>

        {/* mini progress */}
        <div style={{ marginBottom: 16, padding: "0 2px" }}>
            <ProgressBar value={totalT > 0 ? (doneT / totalT) * 100 : 0} color={area.color} height={5} showLabel />
        </div>

        {/* KPI sections */}
        {kpis.map((kpi) => (
            <KPISection
            key={kpi.id}
            kpi={kpi}
            tasks={filteredTasks}
            area={area}
            onUpdateKPI={onUpdateKPI}
            onUpdateTask={onUpdateTask}
            onAddTask={onAddTask}
            onDeleteTask={onDeleteTask}
            />
        ))}

        <button
            onClick={onAddKPI}
            style={{
            border: "1px dashed #D1D5DB",
            background: "transparent",
            borderRadius: 10,
            padding: "10px",
            fontSize: 12,
            color: "#9CA3AF",
            cursor: "pointer",
            width: "100%",
            fontWeight: 600,
            transition: "all .15s",
            }}
            onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = area.color;
            e.currentTarget.style.color = area.color;
            }}
            onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#D1D5DB";
            e.currentTarget.style.color = "#9CA3AF";
            }}
        >
            + Add KPI
        </button>
        </div>
    );
    }

    /* ───────── WEEKLY VIEW ───────── */

    function WeeklyView({ data }) {
    const [currentWeek, setCurrentWeek] = useState(0);

    // figure out month label
    let weekCounter = 0;
    let monthLabel = "";
    let weekInMonth = 0;
    for (const m of MONTHS) {
        if (currentWeek < weekCounter + m.weeks) {
        monthLabel = m.label;
        weekInMonth = currentWeek - weekCounter + 1;
        break;
        }
        weekCounter += m.weeks;
    }

    // gather all tasks active this week
    const activeTasks = [];
    AREAS.forEach((area) => {
        (data.tasks[area.id] || []).forEach((task) => {
        if (task.startWeek != null && task.endWeek != null && task.startWeek <= currentWeek && task.endWeek >= currentWeek) {
            activeTasks.push({ ...task, areaName: area.name, areaColor: area.color, areaIcon: area.icon });
        }
        });
    });

    return (
        <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <button
            onClick={() => setCurrentWeek(Math.max(0, currentWeek - 1))}
            style={{
                width: 32, height: 32, borderRadius: 8, border: "1px solid #E5E7EB",
                background: "#fff", cursor: "pointer", fontSize: 14, display: "flex",
                alignItems: "center", justifyContent: "center",
            }}
            >
            ←
            </button>
            <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#111827" }}>
                {monthLabel} Week {weekInMonth}
            </div>
            <div style={{ fontSize: 11, color: "#9CA3AF" }}>Week {currentWeek} of {TOTAL_WEEKS - 1}</div>
            </div>
            <button
            onClick={() => setCurrentWeek(Math.min(TOTAL_WEEKS - 1, currentWeek + 1))}
            style={{
                width: 32, height: 32, borderRadius: 8, border: "1px solid #E5E7EB",
                background: "#fff", cursor: "pointer", fontSize: 14, display: "flex",
                alignItems: "center", justifyContent: "center",
            }}
            >
            →
            </button>
            {/* week slider */}
            <input
            type="range"
            min={0}
            max={TOTAL_WEEKS - 1}
            value={currentWeek}
            onChange={(e) => setCurrentWeek(Number(e.target.value))}
            style={{ flex: 1, accentColor: "#3B82F6" }}
            />
        </div>

        {activeTasks.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "#9CA3AF", fontSize: 13 }}>
            No active tasks this week. Add tasks in Area views.
            </div>
        ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {activeTasks.map((t) => (
                <div
                key={t.id}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 12px",
                    background: "#fff",
                    borderRadius: 8,
                    border: "1px solid #E5E7EB",
                    borderLeft: `3px solid ${t.areaColor}`,
                }}
                >
                <span style={{ fontSize: 14 }}>{t.areaIcon}</span>
                <span style={{ fontSize: 11, color: "#9CA3AF", minWidth: 36 }}>{t.areaName}</span>
                <span style={{ fontSize: 12, fontWeight: 500, color: "#374151", flex: 1 }}>
                    {t.name || "(untitled)"}
                </span>
                <span style={{ fontSize: 11, color: "#6B7280" }}>{t.responsible}</span>
                <Badge bg={STATUS_COLORS[t.status]?.bg} color={STATUS_COLORS[t.status]?.text}>
                    {t.status}
                </Badge>
                </div>
            ))}
            </div>
        )}
        </div>
    );
    }

    /* ───────── MAIN APP ───────── */

    export default function MCActionTracker() {
    const [data, setData] = useState(initData);
    const [view, setView] = useState("dashboard"); // "dashboard" | areaId | "weekly"
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const selectedArea = AREAS.find((a) => a.id === view);

    return (
        <div
        style={{
            display: "flex",
            height: "100vh",
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            background: "#F8F9FB",
            overflow: "hidden",
        }}
        >
        {/* sidebar */}
        <div
            style={{
            width: sidebarOpen ? 200 : 48,
            background: "#111827",
            color: "#fff",
            transition: "width .2s",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            flexShrink: 0,
            }}
        >
            <div
            style={{
                padding: sidebarOpen ? "16px 14px 8px" : "16px 8px 8px",
                display: "flex",
                alignItems: "center",
                gap: 8,
                borderBottom: "1px solid #1F2937",
                cursor: "pointer",
            }}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            >
            <span style={{ fontSize: 18 }}>☰</span>
            {sidebarOpen && (
                <span style={{ fontSize: 13, fontWeight: 700, letterSpacing: ".3px" }}>MC Tracker</span>
            )}
            </div>

            {/* nav items */}
            <div style={{ flex: 1, padding: "8px 6px", display: "flex", flexDirection: "column", gap: 2 }}>
            {/* dashboard */}
            <button
                onClick={() => setView("dashboard")}
                style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: sidebarOpen ? "8px 10px" : "8px 6px",
                borderRadius: 8,
                border: "none",
                background: view === "dashboard" ? "#1F2937" : "transparent",
                color: view === "dashboard" ? "#fff" : "#9CA3AF",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
                textAlign: "left",
                width: "100%",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                }}
            >
                <span style={{ fontSize: 15 }}>📋</span>
                {sidebarOpen && "Dashboard"}
            </button>

            {/* weekly */}
            <button
                onClick={() => setView("weekly")}
                style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: sidebarOpen ? "8px 10px" : "8px 6px",
                borderRadius: 8,
                border: "none",
                background: view === "weekly" ? "#1F2937" : "transparent",
                color: view === "weekly" ? "#fff" : "#9CA3AF",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
                textAlign: "left",
                width: "100%",
                justifyContent: sidebarOpen ? "flex-start" : "center",
                }}
            >
                <span style={{ fontSize: 15 }}>📅</span>
                {sidebarOpen && "Weekly View"}
            </button>

            <div style={{ height: 1, background: "#1F2937", margin: "6px 0" }} />

            {/* areas */}
            {AREAS.map((a) => {
                const at = data.tasks[a.id] || [];
                const done = at.filter((t) => t.status === "DONE").length;
                return (
                <button
                    key={a.id}
                    onClick={() => setView(a.id)}
                    style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: sidebarOpen ? "7px 10px" : "7px 6px",
                    borderRadius: 8,
                    border: "none",
                    background: view === a.id ? "#1F2937" : "transparent",
                    color: view === a.id ? "#fff" : "#9CA3AF",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 500,
                    textAlign: "left",
                    width: "100%",
                    justifyContent: sidebarOpen ? "flex-start" : "center",
                    }}
                >
                    <span style={{ fontSize: 14 }}>{a.icon}</span>
                    {sidebarOpen && (
                    <>
                        <span style={{ flex: 1 }}>{a.name}</span>
                        {at.length > 0 && (
                        <span style={{ fontSize: 10, color: "#6B7280" }}>
                            {done}/{at.length}
                        </span>
                        )}
                    </>
                    )}
                </button>
                );
            })}
            </div>

            {sidebarOpen && (
            <div style={{ padding: "8px 14px 12px", borderTop: "1px solid #1F2937", fontSize: 9, color: "#4B5563" }}>
                2526 Q3-4 Action Tracker
            </div>
            )}
        </div>

        {/* main content */}
        <div style={{ flex: 1, overflow: "auto", padding: "20px 24px" }}>
            <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            {view === "dashboard" && <Dashboard data={data} onSelectArea={setView} />}
            {view === "weekly" && <WeeklyView data={data} />}
            {selectedArea && <AreaView areaId={view} data={data} setData={setData} />}
            </div>
        </div>
        </div>
    );
    }