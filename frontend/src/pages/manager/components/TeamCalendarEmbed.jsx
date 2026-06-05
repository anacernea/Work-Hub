import { Table } from "@mantine/core";
import { useEffect, useMemo, useState } from "react";
import { getLeaveTypeColor } from "../../../utils/colorsUtils";
import { getFreeDays, getLeaveTypes, getLeaveRequestsByApproverId } from "../../../api/LeaveApi";
import { getUsersByTeam, getWorkLogsByMonth } from "../../../api/UserApi";
import { getCurrentMonth } from "../../../utils/dateUtils";

export default function TeamCalendarEmbed({ previewRequest = null }) {
    const [workLogs, setWorkLogs] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [freeDays, setFreeDays] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);
    const [loggedUser, setLoggedUser] = useState(null);
    const [pendingRequests, setPendingRequests] = useState([]);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        setLoggedUser(user);
        getLeaveTypes().then(setLeaveTypes);
        getFreeDays().then(setFreeDays);
        getUsersByTeam().then(members => {
            if (user) {
                const withoutManager = members.filter(m => m.userId !== user.userId);
                setTeamMembers([user, ...withoutManager]);
            } else {
                setTeamMembers(members);
            }
        });
        if (user) {
            getLeaveRequestsByApproverId(user.userId).then(reqs => {
                setPendingRequests(reqs.filter(r => r.status === 'PENDING'));
            });
        }
    }, []);

    useEffect(() => {
        getWorkLogsByMonth(selectedMonth).then(setWorkLogs);
    }, [selectedMonth]);

    useEffect(() => {
        if (previewRequest) {
            setSelectedMonth(previewRequest.startDate.slice(0, 7));
        }
    }, [previewRequest]);

    const days = useMemo(() => {
        const [year, month] = selectedMonth.split("-");
        const numDays = new Date(year, month, 0).getDate();
        return Array.from({ length: numDays }, (_, i) => i + 1);
    }, [selectedMonth]);

    const workLogMap = useMemo(() => {
        const map = {};
        workLogs.forEach((log) => {
            const key = `${log.user.userId}-${log.date}`;
            map[key] = [log.workedHours, log.leaveHours, log.leaveType?.leaveTypeId];
        });
        return map;
    }, [workLogs]);

    const leaveTypeTemplateMap = useMemo(() => {
        const map = {};
        leaveTypes.forEach(lt => {
            map[lt.leaveTypeId] = lt.leaveTypeTemplate?.leaveTypeTemplateId ?? null;
        });
        return map;
    }, [leaveTypes]);

    const freeDaysSet = useMemo(() => new Set(freeDays.map(d => d.date)), [freeDays]);

    const isNonWorkingDay = (day) => {
        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
        const [y, m] = selectedMonth.split("-").map(Number);
        const dow = new Date(y, m - 1, day).getDay();
        return freeDaysSet.has(dateKey) || dow === 0 || dow === 6;
    };

    const getWeekday = (day) => {
        const [y, m] = selectedMonth.split("-").map(Number);
        const ro = ["Du", "Lu", "Ma", "Mi", "Jo", "Vi", "Sa"];
        return ro[new Date(y, m - 1, day).getDay()];
    };

    const getMonthLabel = () => {
        const [y, m] = selectedMonth.split("-");
        const monthsRo = ["", "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie",
            "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie"];
        return `${monthsRo[Number(m)]} ${y}`;
    };

    const changeMonth = (direction) => {
        let [year, month] = selectedMonth.split("-").map(Number);
        if (direction === "prev") {
            if (month === 1) { year--; month = 12; } else month--;
        } else {
            if (month === 12) { year++; month = 1; } else month++;
        }
        setSelectedMonth(`${year}-${String(month).padStart(2, "0")}`);
    };

    const pendingDaySet = useMemo(() => {
        const set = new Set();
        const [year, month] = selectedMonth.split("-").map(Number);
        const numDays = new Date(year, month, 0).getDate();
        pendingRequests.forEach(req => {
            for (let d = 1; d <= numDays; d++) {
                const dateKey = `${selectedMonth}-${String(d).padStart(2, "0")}`;
                if (dateKey >= req.startDate && dateKey <= req.endDate) {
                    set.add(`${req.user.userId}-${dateKey}`);
                }
            }
        });
        return set;
    }, [pendingRequests, selectedMonth]);

    const isPreviewDay = (userId, day) => {
        if (!previewRequest || previewRequest.user.userId !== userId) return false;
        if (isNonWorkingDay(day)) return false;
        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
        return dateKey >= previewRequest.startDate && dateKey <= previewRequest.endDate;
    };

    const isPendingDay = (userId, day) => {
        if (isNonWorkingDay(day)) return false;
        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
        return pendingDaySet.has(`${userId}-${dateKey}`);
    };

    const previewUserId = previewRequest?.user.userId;

    return (
        <div>
            <div className="flex items-center justify-center gap-6 mb-4">
                <button onClick={() => changeMonth("prev")} className="text-2xl px-3">‹</button>
                <h2 className="text-xl font-bold text-[#a40433]">{getMonthLabel()}</h2>
                <button onClick={() => changeMonth("next")} className="text-2xl px-3">›</button>
            </div>

            <div className="overflow-x-auto">
                <Table withTableBorder withColumnBorders stickyHeader>
                    <Table.Thead>
                        <Table.Tr>
                            <Table.Th style={{
                                minWidth: 150,
                                background: "#ffffff",
                                color: "black",
                                position: "sticky",
                                left: 0,
                                zIndex: 3,
                                boxShadow: "2px 0 0 #adb5bd",
                            }} />
                            {days.map(day => (
                                <Table.Th key={day} style={{ background: "#ffffff", textAlign: "center", minWidth: 34 }}>
                                    <div className="flex flex-col items-center leading-none">
                                        <span className="text-[10px]">{getWeekday(day)}</span>
                                        <span className="text-sm font-bold">{day}</span>
                                    </div>
                                </Table.Th>
                            ))}
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                        {teamMembers.map(user => {
                            const isPreviewUser = user.userId === previewUserId;
                            return (
                                <Table.Tr
                                    key={user.userId}
                                    style={isPreviewUser ? { outline: "2px solid #f59e0b", outlineOffset: "-1px" } : {}}
                                >
                                    <Table.Td style={{
                                        fontWeight: 600,
                                        position: "sticky",
                                        left: 0,
                                        background: isPreviewUser ? "#fffbeb" : "white",
                                        zIndex: 2,
                                        boxShadow: "2px 0 0 #adb5bd",
                                    }}>
                                        {user.userId === loggedUser?.userId
                                            ? <div className="font-bold">{user.firstName} {user.lastName}</div>
                                            : <>{user.firstName} {user.lastName}</>
                                        }
                                    </Table.Td>
                                    {days.map(day => {
                                        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
                                        const key = `${user.userId}-${dateKey}`;
                                        const [, leaveHours, leaveTypeId] = workLogMap[key] ?? [0, 0, null];
                                        const preview = isPreviewDay(user.userId, day);
                                        const nonWorking = isNonWorkingDay(day);

                                        if (preview) {
                                            return (
                                                <Table.Td key={day} style={{ background: "#fef3c7", textAlign: "center", padding: 6 }}>
                                                    <div style={{
                                                        width: 10, height: 10, borderRadius: "50%",
                                                        backgroundColor: "#f59e0b", margin: "auto",
                                                    }} />
                                                </Table.Td>
                                            );
                                        }

                                        if (isPendingDay(user.userId, day)) {
                                            return (
                                                <Table.Td key={day} style={{ background: "#fef3c7", textAlign: "center", padding: 6 }}>
                                                    <div style={{
                                                        width: 10, height: 10, borderRadius: "50%",
                                                        backgroundColor: "#f97316", margin: "auto",
                                                    }} />
                                                </Table.Td>
                                            );
                                        }

                                        if (leaveHours > 0 && leaveTypeId) {
                                            return (
                                                <Table.Td key={day} style={{
                                                    background: nonWorking ? "#ffffff" : "#f3f2f2",
                                                    textAlign: "center", padding: 6,
                                                }}>
                                                    <div style={{
                                                        width: 10, height: 10, borderRadius: "50%",
                                                        backgroundColor: getLeaveTypeColor(leaveTypeId, leaveTypeTemplateMap[leaveTypeId]),
                                                        margin: "auto",
                                                    }} />
                                                </Table.Td>
                                            );
                                        }

                                        return (
                                            <Table.Td key={day} style={{
                                                background: nonWorking ? "#ffffff" : "#f3f2f2",
                                                textAlign: "center", padding: 6,
                                            }} />
                                        );
                                    })}
                                </Table.Tr>
                            );
                        })}
                    </Table.Tbody>
                </Table>

                <div className="pt-4 pb-2 flex items-center gap-4 text-sm flex-wrap">
                    <span className="font-semibold mr-2">Legendă:</span>
                    {leaveTypes.map(lt => (
                        <div key={lt.leaveTypeId} className="flex items-center gap-2">
                            <span
                                className="inline-block h-3 w-3 rounded-full"
                                style={{ background: getLeaveTypeColor(lt.leaveTypeId, lt.leaveTypeTemplate?.leaveTypeTemplateId) }}
                            />
                            <span>{lt.name}</span>
                        </div>
                    ))}
                    <div className="flex items-center gap-2">
                        <span className="inline-block h-3 w-3 rounded-full" style={{ background: "#f97316" }} />
                        <span>Cerere în așteptare</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
