import {Table, Notification, Select} from "@mantine/core";
import {useEffect, useMemo, useState} from "react";
import {getLeaveTypeColor} from "../utils/colorsUtils";
import {getFreeDays, getLeaveTypes} from "../api/LeaveApi";
import {getStatusByMonthAndUser, getUsers, getWorkLogsByMonth, updateStatusForMonthForUser, getUsersByTeam} from "../api/UserApi";
import {getCurrentMonth, getPreviousMonth} from "../utils/dateUtils";
import {getCompanySettingsByCompanyId} from "../api/CompanyApi";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function TeamCalendar() {

    const [workLogs, setWorkLogs] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
    const [leaveTypes, setLeaveTypes] = useState([]);
    const [freeDays, setFreeDays] = useState([]);
    const [validatingUserId, setValidatingUserId] = useState(null);
    const [prevMonthValidated, setPrevMonthValidated] = useState(false);
    const [monthStatusByUser, setMonthStatusByUser] = useState({});
    const WorkLogStatus = {
        VALIDAT: "VALIDAT",
        NEVALIDAT: "NEVALIDAT",
    };
    const [loggedUser, setLoggedUser] = useState(null);
    const [calendarVisibleForEveryone, setCalendarVisibleForEveryone] = useState(null);
    const [managedTeamId, setManagedTeamId] = useState(null);
    const [managedTeamName, setManagedTeamName] = useState(null);
    const loggedUserId = loggedUser?.userId;
    const isAdmin = loggedUser?.profile?.includes("ADMIN") ?? false;
    const isManager = loggedUser?.profile === "MANAGER";

    const currentMonthKey = getCurrentMonth();
    const prevMonthKey = getPreviousMonth(currentMonthKey);

    const selectedMonthValidated = monthStatusByUser[loggedUserId] === WorkLogStatus.VALIDAT;
    const workedHoursReport = true;

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        setLoggedUser(user);
        getLeaveTypes().then(data => setLeaveTypes(data));
        getFreeDays().then(data => setFreeDays(data));

        const companyId = user?.company?.companyId;
        if (companyId) {
            getCompanySettingsByCompanyId(companyId)
                .then(s => {
                    setCalendarVisibleForEveryone(s.calendarVisibleForEveryone);
                    if (!s.calendarVisibleForEveryone && user?.profile === "MANAGER") {
                        getUsersByTeam().then(members => {
                            if (members.length > 0) {
                                const tId = String(members[0].team?.teamId);
                                setManagedTeamId(tId);
                                setManagedTeamName(members[0].team?.name ?? "Echipa gestionată");
                                setSelectedTeamId(tId);
                            }
                        }).catch(() => {});
                    }
                })
                .catch(() => setCalendarVisibleForEveryone(true));
        }
    }, []);

    useEffect(() => {
        getWorkLogsByMonth(selectedMonth).then(data => setWorkLogs(data));
    }, [selectedMonth]);

    useEffect(() => {
        if (selectedMonth !== currentMonthKey || !loggedUserId) return;
        getStatusByMonthAndUser(prevMonthKey, loggedUserId)
            .then((res) => setPrevMonthValidated(res === WorkLogStatus.VALIDAT))
            .catch(() => setPrevMonthValidated(false));
    }, [selectedMonth, loggedUserId]);

    const days = useMemo(() => {
        const [year, month] = selectedMonth.split("-");
        const numDays = new Date(year, month, 0).getDate();
        return Array.from({ length: numDays }, (_, i) => i + 1);
    }, [selectedMonth]);


    const workLogMap = useMemo(() => {
        const map = {};
        workLogs.forEach((log) => {
            const userId = log.user.userId;
            const date = log.date;
            const workedHours = log.workedHours;
            const leaveHours = log.leaveHours;
            const leaveTypeId = log.leaveType?.leaveTypeId;
            const status = log.status;

            const key = `${userId}-${date}`;
            map[key] = [workedHours, leaveHours, leaveTypeId, status];
        });
        return map;
    }, [workLogs]);

    const usersWithLogs = useMemo(() => {
        const map = new Map();
        workLogs.forEach((wl) => {
            if (wl.user.status === "ACTIV") map.set(wl.user.userId, wl.user);
        });
        return Array.from(map.values());
    }, [workLogs]);

    const [selectedTeamId, setSelectedTeamId] = useState("ALL");

    const teamFilterOptions = useMemo(() => {
        const teamMap = new Map();
        usersWithLogs.forEach((u) => {
            if (u.team?.teamId) teamMap.set(u.team.teamId, u.team.name);
        });
        return [
            { value: "ALL", label: "Toate echipele" },
            ...Array.from(teamMap.entries()).map(([id, name]) => ({ value: String(id), label: name })),
        ];
    }, [usersWithLogs]);

    const managerFilterOptions = useMemo(() => {
        if (!isManager || calendarVisibleForEveryone !== false || !managedTeamId) return null;
        const ownTeamId = String(loggedUser?.team?.teamId ?? "");
        const ownTeamName = loggedUser?.team?.name;
        const options = [{ value: managedTeamId, label: managedTeamName }];
        if (ownTeamId && ownTeamId !== managedTeamId)
            options.push({ value: ownTeamId, label: ownTeamName ?? "Echipa mea" });
        if (options.length > 1)
            return [{ value: "ALL", label: "Toate" }, ...options];
        return options;
    }, [isManager, calendarVisibleForEveryone, managedTeamId, managedTeamName, loggedUser]);

    const showTeamFilter = isAdmin
        || calendarVisibleForEveryone === true
        || (isManager && managerFilterOptions && managerFilterOptions.length > 1);

    const displayedUsers = useMemo(() => {
        if (calendarVisibleForEveryone === null) return [];

        if (!calendarVisibleForEveryone && !isAdmin) {
            if (isManager) {
                const ownTeamId = String(loggedUser?.team?.teamId ?? "");
                const ownTeamManagerId = loggedUser?.team?.manager?.userId;

                if (selectedTeamId === "ALL") {
                    return usersWithLogs.filter(u => {
                        const uTeamId = String(u.team?.teamId ?? "");
                        return uTeamId === managedTeamId
                            || (ownTeamId && uTeamId === ownTeamId)
                            || (ownTeamManagerId && u.userId === ownTeamManagerId);
                    });
                }
                return usersWithLogs.filter(u => {
                    const uTeamId = String(u.team?.teamId ?? "");
                    const matchesTeam = uTeamId === selectedTeamId;
                    const isOwnTeamManager = selectedTeamId === ownTeamId
                        && ownTeamManagerId && u.userId === ownTeamManagerId;
                    return matchesTeam || isOwnTeamManager;
                });
            }

            const userTeamId = String(loggedUser?.team?.teamId ?? "");
            const teamManagerId = loggedUser?.team?.manager?.userId;
            return usersWithLogs.filter(u =>
                String(u.team?.teamId) === userTeamId ||
                (teamManagerId && u.userId === teamManagerId)
            );
        }

        if (selectedTeamId === "ALL") return usersWithLogs;
        return usersWithLogs.filter((u) => String(u.team?.teamId) === selectedTeamId);
    }, [usersWithLogs, selectedTeamId, calendarVisibleForEveryone, isAdmin, isManager, loggedUser, managedTeamId]);

    const leaveTypeTemplateMap = useMemo(() => {
        const map = {};
        leaveTypes.forEach(lt => {
            map[lt.leaveTypeId] = lt.leaveTypeTemplate?.leaveTypeTemplateId ?? null;
        });
        return map;
    }, [leaveTypes]);


    useEffect(() => {
        if (!usersWithLogs.length) return;

        (async () => {
            const entries = await Promise.all(
                usersWithLogs.map(async (u) => {
                    try {
                        const status = await getStatusByMonthAndUser(selectedMonth, u.userId);
                        return [u.userId, status];
                    } catch {
                        return [u.userId, WorkLogStatus.NEVALIDAT];
                    }
                })
            );
            setMonthStatusByUser(Object.fromEntries(entries));

        })();
    }, [usersWithLogs]);

    const freeDaysSet = useMemo(() => new Set(freeDays.map(d => d.date)), [freeDays]);

    const isNonWorkingDay = (day) =>{
        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
        const [y, m] = selectedMonth.split("-").map(Number);
        const dayOfWeek = new Date(y, m - 1, day).getDay();

        const isFreeDay = freeDaysSet.has(dateKey);
        const isWeekendDay = (dayOfWeek === 0 || dayOfWeek === 6);

        return isFreeDay || isWeekendDay;
    }
    const getWeekday = (day) => {
        const [y, m] = selectedMonth.split("-").map(Number);
        const dayOfWeek = new Date(y, m - 1, day).getDay();
        const ro = ["Du", "Lu", "Ma", "Mi", "Jo", "Vi", "Sa"];
        return ro[dayOfWeek];
    }

    const getMonthLabel = () => {
        const [y, m] = selectedMonth.split("-");
        const num = Number(m);
        const monthsRo = ["", "Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie", "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie",];
        return `${monthsRo[num]} ${y}`;
    };

    const changeMonth = (direction) => {
        let [year, month] = selectedMonth.split("-").map(Number);

        if (direction === "prev") {
            if (month === 1) {
                year -= 1;
                month = 12;
            } else {
                month -= 1;
            }
        } else if (direction === "next") {
            if (month === 12) {
                year += 1;
                month = 1;
            } else {
                month += 1;
            }
        }

        setSelectedMonth(`${year}-${String(month).padStart(2, "0")}`);
    };

    const getEmployeesOnLeaveCount = (day) => {
        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
        let count = 0;

        displayedUsers.forEach((user) => {
            const key = `${user.userId}-${dateKey}`;
            const [workedHours, leaveHours, leaveTypeId] = workLogMap[key] ?? [0, 0, null];

            if (leaveHours > 0) {
                count++;
            }
        });

        return count;
    };

    //for status:

    const handleUpdateStatusMonth = async (userId, status) => {
        try {
            setValidatingUserId(userId);
            await updateStatusForMonthForUser(selectedMonth, userId, status);
            const refreshed = await getWorkLogsByMonth(selectedMonth);
            setWorkLogs(refreshed);
        } finally {
            setValidatingUserId(null);
        }
    };

    const userHasValidated = (userId) => monthStatusByUser[userId] === WorkLogStatus.VALIDAT;

    const canUpdateStatus = (selectedMonth) => {
        const [y, m] = selectedMonth.split("-").map(Number);

        const now = new Date();
        const nowYM = new Date(now.getFullYear(), now.getMonth(), 1);
        const targetYM = new Date(y, m - 1, 1);

        return targetYM < nowYM;
    };
    const validationWindowOpen = canUpdateStatus(selectedMonth);

    const getTotalWorkedHoursForUser = (userId) => {
        return days.reduce((sum, day) => {
            const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
            const key = `${userId}-${dateKey}`;
            const workedHours = workLogMap[key]?.[0] ?? 0;
            return sum + workedHours;
        }, 0);
    };

    const getTotalWorkedHoursForDay = (day) => {
        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
        return displayedUsers.reduce((sum, user) => {
            const key = `${user.userId}-${dateKey}`;
            const workedHours = workLogMap[key]?.[0] ?? 0;
            return sum + workedHours;
        }, 0);
    };

    const getGrandTotalWorkedHours = () => {
        return displayedUsers.reduce((sum, user) => sum + getTotalWorkedHoursForUser(user.userId), 0);
    };

    const handleDownloadReport = (workedHoursReport) => {
        const headerRow = workedHoursReport ? [
            "Angajat",
            ...days.map((day) => `${getWeekday(day)} ${day}`),
            "Total ore lucrate",
        ] :
            [
                "Angajat",
                ...days.map((day) => `${getWeekday(day)} ${day}`),
            ]
        ;

        const dataRows = displayedUsers.map((user) => {
            const row = [`${user.firstName} ${user.lastName}`];

            days.forEach((day) => {
                const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
                const key = `${user.userId}-${dateKey}`;
                if(workedHoursReport) {
                    const workedHours = workLogMap[key]?.[0] ?? 0;
                    row.push(workedHours);
                }
                else{
                    const leaveHours = workLogMap[key]?.[1] ?? 0;
                    row.push(leaveHours);
                }

            });
            if(workedHoursReport)
                row.push(getTotalWorkedHoursForUser(user.userId));
            return row;
        });

        const leaveTotalsRow = [
            "Total persoane în concediu",
            ...days.map((day) => (isNonWorkingDay(day) ? "" : (getEmployeesOnLeaveCount(day) || "-"))),
            "-",
        ];

        const workedTotalsRow = [
            "Total ore lucrate",
            ...days.map((day) => (isNonWorkingDay(day) ? "" : getTotalWorkedHoursForDay(day))),
            getGrandTotalWorkedHours(),
        ];

        const worksheetData = workedHoursReport ? [headerRow, ...dataRows, leaveTotalsRow, workedTotalsRow] : [headerRow, ...dataRows, leaveTotalsRow];

        const worksheet = XLSX.utils.aoa_to_sheet(worksheetData); //array of arrays -> foaie excel
        const workbook = XLSX.utils.book_new(); //excel nou

        worksheet["!cols"] = [
            { wch: 25 },
            ...days.map(() => ({ wch: 10 })),
            { wch: 12 },
        ];

        XLSX.utils.book_append_sheet(workbook, worksheet, "Raport");

        //format binar
        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
        });

        //blob (container de date binare)
        const fileData = new Blob([excelBuffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
        });

        if(workedHoursReport)
            saveAs(fileData, `raport-pontaj-${selectedMonth}.xlsx`);
        else
            saveAs(fileData, `raport-concedii-${selectedMonth}.xlsx`);

    };


    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">

            <div className="px-4 pt-6 pb-2" />

            {/* {selectedMonth === currentMonthKey && !prevMonthValidated && (
                <div className="px-4 mt-4 mb-4">
                    <Notification withCloseButton={false}>Validează zilele de concediu din luna trecută, pentru a putea beneficia de bonuri de masă!</Notification>
                </div>
            )} */}

             {/* FILTRU ECHIPĂ */}
            {showTeamFilter && (
                <div className="px-4 mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Echipă</p>
                    <Select
                        className="w-56"
                        data={isManager && !calendarVisibleForEveryone ? managerFilterOptions : teamFilterOptions}
                        value={selectedTeamId}
                        onChange={(v) => setSelectedTeamId(v ?? "ALL")}
                        allowDeselect={false}
                    />
                </div>
            )}


            <div className="flex items-center justify-center gap-6 mb-4">

                {/* Săgeata stânga */}
                <button onClick={() => changeMonth("prev")} className="text-2xl px-3">
                    ‹
                </button>

                <h2 className="text-2xl font-bold text-[#a40433]">
                    {getMonthLabel()}
                </h2>

                {/* Săgeata dreapta */}
                <button onClick={() => changeMonth("next")} className="text-2xl px-3">
                    ›
                </button>

            </div>

            {/* TABEL */}
            <div className="px-4 pb-10">
                <div className="overflow-x-auto">
                    <Table withTableBorder withColumnBorders stickyHeader>
                        <Table.Thead>
                            <Table.Tr>
                                <Table.Th
                                    //style={{minWidth: 200, background: "#a40433", color: "white", position: "sticky", left: 0, zIndex: 2, borderRight: "1px solid #dee2e6"}}
                                    style={{
                                        minWidth: 150,
                                        background: "#ffffff",
                                        color: "black",
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 3,
                                        boxShadow: "2px 0 0 #adb5bd"
                                    }}
                                >
                            
                                </Table.Th>

                                {days.map((day) => (
                                    <Table.Th
                                        key={day}
                                        style={{background: "#ffffff",
                                            color: "black",
                                            textAlign: "center", minWidth: 34,}}
                                    >
                                        <div className="flex flex-col items-center leading-none">
                                            <span className="text-[10px]">{getWeekday(day)}</span>
                                            <span className="text-sm font-bold">{day}</span>
                                        </div>
                                    </Table.Th>
                                ))}
                                <Table.Th
                                    style={{
                                        background: "#ffffff",
                                        color: "black",
                                        textAlign: "center",
                                        minWidth: 62,
                                    }}
                                >
                                    Total ore
                                </Table.Th>

                            </Table.Tr>
                        </Table.Thead>

                        <Table.Tbody>
                            {displayedUsers.map((user) => (
                                <Table.Tr key={user.userId}>
                                    <Table.Td
                                        style={{
                                            fontWeight: 600,
                                            position: "sticky",
                                            left: 0,
                                            background: "white",
                                            zIndex: 2,
                                            boxShadow: "2px 0 0 #adb5bd",
                                        }}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span>
                                              {user.firstName} {user.lastName}
                                            </span>

                                            {/* {(user.userId === loggedUserId && !isAdmin && !isManager && validationWindowOpen) && (
                                                <button
                                                    onClick={() => handleUpdateStatusMonth(user.userId, WorkLogStatus.VALIDAT)}
                                                    disabled={validatingUserId === user.userId || selectedMonthValidated}
                                                    className="text-xs px-2 py-1 rounded bg-[#32a852] hover:bg-[#2b8f46] text-white disabled:opacity-60 disabled:hover:bg-[#32a852]"
                                                    title="Validează toate zilele din luna curentă"
                                                >
                                                    {validatingUserId === user.userId ? "Se validează..." : selectedMonthValidated ? "Validat" : "Validează"}
                                                </button>
                                            )}

                                            {(isAdmin || isManager)&& validationWindowOpen && (
                                                <button
                                                    onClick={() =>
                                                        handleUpdateStatusMonth(
                                                            user.userId,
                                                            userHasValidated(user.userId) ? WorkLogStatus.NEVALIDAT : WorkLogStatus.VALIDAT
                                                        )
                                                    }
                                                    disabled={validatingUserId === user.userId || !validationWindowOpen}
                                                    className={`text-xs px-2 py-1 rounded text-white disabled:opacity-60 ${
                                                        userHasValidated(user.userId)
                                                            ? "bg-gray-500 hover:bg-gray-600"
                                                            : "bg-[#32a852] hover:bg-[#2b8f46]"
                                                    } ${
                                                        userHasValidated(user.userId)
                                                            ? "disabled:hover:bg-gray-500"
                                                            : "disabled:hover:bg-[#32a852]"
                                                    }`}
                                                    title={
                                                        userHasValidated(user.userId)
                                                            ? "Invalidează toate zilele din luna selectată"
                                                            : "Validează toate zilele din luna selectată"
                                                    }
                                                >
                                                    {validatingUserId === user.userId
                                                        ? "Se actualizează..."
                                                        : userHasValidated(user.userId)
                                                            ? "Invalidează"
                                                            : "Validează"}
                                                </button>
                                            )} */}
                                        </div>
                                    </Table.Td>


                                    {days.map((day) => {
                                        const dateKey = `${selectedMonth}-${String(day).padStart(2, "0")}`;
                                        const key = `${user.userId}-${dateKey}`;
                                        const [workedHours, leaveHours, leaveTypeId] = workLogMap[key] ?? [0, 0, null];

                                        if (leaveHours > 0 && leaveTypeId) {
                                            return (
                                                <Table.Td key={day} style={{background: isNonWorkingDay(day)? "#ffffff" : "#f3f2f2", textAlign: "center", padding: 6}}>
                                                    <div
                                                        style={{width: 10, height: 10, borderRadius: "50%", backgroundColor: getLeaveTypeColor(leaveTypeId, leaveTypeTemplateMap[leaveTypeId]), margin: "auto",}}
                                                    />
                                                </Table.Td>
                                            );
                                        }

                                        return (
                                            <Table.Td
                                                key={day}
                                                style={{ background: isNonWorkingDay(day)? "#ffffff" : "#f3f2f2", textAlign: "center", padding: 6 }}
                                            >

                                            </Table.Td>
                                        );
                                    })}

                                    <Table.Td
                                        style={{
                                            background: "#f3f2f2",
                                            fontWeight: 700,
                                            textAlign: "center",
                                            padding: 3,
                                        }}
                                    >
                                        {getTotalWorkedHoursForUser(user.userId)}
                                    </Table.Td>

                                </Table.Tr>
                            ))}
                            <Table.Tr>
                                <Table.Td
                                    style={{fontWeight: 600, background: "#ffffff", color: "black", position: "sticky", left: 0, zIndex: 2, boxShadow: "2px 0 0 #adb5bd"}}
                                >
                                    Total persoane în concediu
                                </Table.Td>

                                {days.map((day) => {
                                    if(isNonWorkingDay(day))
                                        return(
                                            <Table.Td
                                                key={day}
                                                style={{background: "#ffffff", fontWeight: 600, padding: 6}}
                                            >

                                            </Table.Td>
                                        )
                                    if(getEmployeesOnLeaveCount(day) === 0)
                                        return(
                                            <Table.Td
                                                key={day}
                                                style={{fontWeight: 600, background: "#ffffff", color: "black", textAlign: "center", padding: 6}}
                                            >
                                                -
                                            </Table.Td>
                                        );
                                    return (

                                        <Table.Td
                                            key={day}
                                            style={{fontWeight: 600, background: "#ffffff", color: "black", textAlign: "center", padding: 6}}
                                        >
                                            {getEmployeesOnLeaveCount(day)}
                                        </Table.Td>
                                    );
                                })}
                                <Table.Td
                                    style={{
                                        fontWeight: 600,
                                        background: "#ffffff",
                                        color: "black",
                                        textAlign: "center",
                                        padding: 6,
                                    }}
                                >
                                    -
                                </Table.Td>

                            </Table.Tr>

                            {/* <Table.Tr>
                                <Table.Td
                                    style={{
                                        fontWeight: 600,
                                        background: "#a40433",
                                        color: "white",
                                        position: "sticky",
                                        left: 0,
                                        zIndex: 2,
                                        borderRight: "1px solid #dee2e6",
                                    }}
                                >
                                    Total ore lucrate
                                </Table.Td>

                                {days.map((day) => (
                                    <Table.Td
                                        key={day}
                                        style={{
                                            fontWeight: 600,
                                            background: isNonWorkingDay(day) ? "#ffffff" : "#a40433",
                                            color: isNonWorkingDay(day) ? "black" : "white",
                                            textAlign: "center",
                                            padding: 6,
                                        }}
                                    >
                                        {isNonWorkingDay(day) ? "" : getTotalWorkedHoursForDay(day)}
                                    </Table.Td>
                                ))}

                                <Table.Td
                                    style={{
                                        fontWeight: 700,
                                        background: "#a40433",
                                        color: "white",
                                        textAlign: "center",
                                        padding: 6,
                                    }}
                                >
                                    {getGrandTotalWorkedHours()}
                                </Table.Td>
                            </Table.Tr> */}

                        </Table.Tbody>
                    </Table>

                    <div className="py-6">
                        <div className="pt-3 flex items-center gap-4 text-sm">
                            <span className="font-semibold mr-2">Legendă:</span>

                            {leaveTypes.map((leaveType) => (
                                <div
                                    key={leaveType.leaveTypeId}
                                    className="flex items-center gap-2"
                                >
                                    <span
                                        className="inline-block h-3 w-3 rounded-full"
                                        style={{ background: getLeaveTypeColor(leaveType.leaveTypeId, leaveType.leaveTypeTemplate?.leaveTypeTemplateId) }}
                                    />
                                    <span>
                                        {leaveType.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>

            {/* {isAdmin && (
                <div className="px-10 flex flex-col gap-5">
                    <div>
                        <button
                            onClick={() => handleDownloadReport(workedHoursReport)}
                            className="bg-[#a40433] text-white px-4 py-2 rounded-lg"
                        >
                            Descarcă raportul de pontaj
                        </button>
                    </div>

                    <div>
                        <button
                            onClick={() => handleDownloadReport(!workedHoursReport)}
                            className="bg-[#a40433] text-white px-4 py-2 rounded-lg"
                        >
                            Descarcă raportul de concedii
                        </button>
                    </div>
                </div>
            )} */}

        </div>
    );
}
