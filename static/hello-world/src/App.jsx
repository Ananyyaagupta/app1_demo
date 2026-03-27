// import React, { useEffect, useState } from 'react';
// // import { requestJira } from '@forge/bridge';
// import { invoke } from '@forge/bridge';
// import './App.css';

// function App() {
//     const [users, setUsers] = useState([]);
//     const [selectedUser, setSelectedUser] = useState('');
//     const [userDetails, setUserDetails] = useState(null);
//     const [dropdownOpen, setDropdownOpen] = useState(false);

//     const getUsers = async () => {
//         const userList = await invoke('getUsers');
//         setUsers(userList);
//     };

//     const getUserDetails = async (accountId) => {
//         const user = await invoke('getUserDetails', { accountId });
//         setUserDetails(user);
//     };

//     const handleSelectUser = async (accountId) => {
//         setSelectedUser(accountId);
//         setDropdownOpen(false);
//         if (accountId) {
//             await invoke('saveUser', { accountId });
//             getUserDetails(accountId);
//         }
//     };

//     useEffect(() => {
//         getUsers();

//         const loadSavedUser = async () => {
//             const savedUser = await invoke('getSavedUser');
//             if (savedUser) {
//                 setSelectedUser(savedUser);
//                 getUserDetails(savedUser);
//             }
//         };

//         loadSavedUser();
//     }, []);

//     // Close dropdown when clicking outside
//     useEffect(() => {
//         const onClickOutside = (event) => {
//             const dropdown = document.querySelector('.dropdown');
//             if (dropdown && !dropdown.contains(event.target)) {
//                 setDropdownOpen(false);
//             }
//         };

//         if (dropdownOpen) {
//             document.addEventListener('click', onClickOutside);
//         }

//         return () => {
//             document.removeEventListener('click', onClickOutside);
//         };
//     }, [dropdownOpen]);

//     const selectedUserObj = users.find((u) => u.accountId === selectedUser);

//     return (
//         <div className="container">
//             <div className="form">
//                 <h2 className="heading-medium">SELECT USER</h2>
//                 <div className="select-container">
//                     <div className="dropdown">
//                         <button
//                             type="button"
//                             className="dropdown-toggle"
//                             onClick={() => setDropdownOpen((open) => !open)}
//                         >
//                             {selectedUserObj ? (
//                                 <>
//                                     <img
//                                         className="dropdown-avatar"
//                                         src={selectedUserObj.avatarUrls?.['48x48']}
//                                         alt={selectedUserObj.displayName}
//                                     />
//                                     {selectedUserObj.displayName}
//                                 </>
//                             ) : (
//                                 'Select user'
//                             )}
//                             <span className="dropdown-caret">▾</span>
//                         </button>
//                         {dropdownOpen && (
//                             <ul className="dropdown-menu">
//                                 {users.map((user) => (
//                                     <li
//                                         key={user.accountId}
//                                         className={`dropdown-item ${
//                                             user.accountId === selectedUser ? 'selected' : ''
//                                         }`}
//                                         onClick={() => handleSelectUser(user.accountId)}
//                                     >
//                                         <img
//                                             className="dropdown-avatar"
//                                             src={user.avatarUrls?.['48x48']}
//                                             alt={user.displayName}
//                                         />
//                                         {user.displayName}
//                                     </li>
//                                 ))}
//                             </ul>
//                         )}
//                     </div>
//                 </div>
//                 {userDetails && (
//                     <div className="details-box">
//                         <h3 className="heading-small">User details</h3>
//                         <div className="user-details">
//                             <div>
//                                 <strong>Name:</strong> {userDetails.displayName}
//                             </div>
//                             <div>
//                                 <strong>Account ID:</strong> {userDetails.accountId}
//                             </div>
//                             <div>
//                                 <strong>Account Type:</strong> {userDetails.accountType}
//                             </div>
//                         </div>
//                         {/* <div className="avatar-center">
//                             <img
//                                 src={userDetails.avatarUrls?.['48x48']}
//                                 alt={userDetails.displayName}
//                                 className="avatar"
//                             />
//                         </div> */}
//                     </div>
//                 )}
//             </div>
//         </div>
//     );
// }

// export default App;
import React, { useEffect, useState } from 'react';
import { invoke } from '@forge/bridge';
import './App.css';

function App() {
    const [users, setUsers] = useState([]);
    const [teamName, setTeamName] = useState('');
    const [selectedUsers, setSelectedUsers] = useState([]);
    // const [manager, setManager] = useState(null);
    const [showModal, setShowModal] = useState(false);
    // const [userSearch, setUserSearch] = useState('');
    const [managerSearch, setManagerSearch] = useState('');
    const [selectedManager, setSelectedManager] = useState(null);
    const [createdTeams, setCreatedTeams] = useState([]);     // to store previously created teams
    const [message, setMessage] = useState('');
    const [projects, setProjects] = useState([]);
    const [selectedProjects, setSelectedProjects] = useState([]);
    const [projectSearch, setProjectSearch] = useState('');
    const [customers, setCustomers] = useState(users); // list of all customers
    const [selectedCustomers, setSelectedCustomers] = useState([]);
    // const [customerSearch, setCustomerSearch] = useState('');
    const [editingTeam, setEditingTeam] = useState(null);   
    // const[managerdropdownOpen, setManagerDropdownOpen] = useState(false);
    const fetchUsers = async () => {
        const userList = await invoke('getUsers');
        console.log("Fetched users:", userList);
        setUsers(userList);
    };

    useEffect(() => {
        // fetchUsers();
        // invoke('runMigration');
        const init = async () => {
        try {
            const res = await invoke('runMigration');
            console.log("Migration result:", res);
        } catch (e) {
            console.error("Migration failed:", e);
        }

        await fetchUsers();
        // fetch proejcts
         try {
                const projectList = await invoke('getProjects');
                console.log("Fetched projects:", projectList);
                setProjects(projectList);
            } catch (e) {
                console.error("Failed to fetch projects:", e);
            }
        // to load existing teams
        try {
            const existingTeams = await invoke('getTeams');
            console.log("Fetched teams:", existingTeams);
            if (existingTeams?.length > 0) {
                setCreatedTeams(existingTeams);
            }
        } catch (e) {
            console.error("Failed to fetch teams:", e);
        }
    };
        init();
    }, []);
    // reset form
    const resetForm = () => {
        setTeamName('');
        setSelectedUsers([]);
        setSelectedManager(null);
        setSelectedProjects([]);
        setSelectedCustomers([]);
        setUserSearch('');
        setManagerSearch('');
        setProjectSearch('');
        setCustomerSearch('');
        setEditingTeam(null);
    };
    // handle edit button 
    const handleEditTeam = (team) => {
        console.log("Editing team:", team);
        setEditingTeam(team);
        setTeamName(team.name);
        setSelectedUsers(team.users ?? []);
        setSelectedManager(team.manager ?? null);
        setSelectedProjects(team.projects ?? []);
        setSelectedCustomers(team.customers ?? []);
        setShowModal(true);
    };
    const toggleUser = (user) => {
        setSelectedUsers((prev) => {
            if (prev.find((u) => u.accountId === user.accountId)) {
                return prev.filter((u) => u.accountId !== user.accountId);
            }
            return [...prev, user];
        });
    };
     const toggleProject = (project) => {
        setSelectedProjects((prev) => {
            const exists = prev.some((p) => p.id === project.id);
            if (exists) return prev.filter((p) => p.id !== project.id);
            return [...prev, project];
        });
    };

    const toggleCustomer = (customer) => {
        setSelectedCustomers((prev) => {
            const exists = prev.some((c) => c.accountId === customer.accountId);
            if (exists) return prev.filter((c) => c.accountId !== customer.accountId);
            return [...prev, customer];
        });
    };
    const refreshTeams = async () => {
        const updatedTeams = await invoke('getTeams');
        if (updatedTeams?.length > 0) setCreatedTeams(updatedTeams);
    };
    const handleCreateTeam = async () => {
        if(!teamName.trim()) {
            alert('Team name is required');
            return;
        }
        if(selectedUsers.length === 0) {
            alert('Select at least one user');
            return;
        }
        if (selectedProjects.length === 0) {
            alert('Select at least one project');
            return;
        }
        if(!selectedManager) {
            alert('Select a manager');
            return;
        }
        const teamkey = JSON.stringify({ 
            name: teamName, 
            manager: selectedManager.accountId, 
            users: selectedUsers.map((u) => u.accountId).sort(),
            projects: selectedProjects.map(p => p.id).sort(),
            customers: selectedCustomers.map(c => c.accountId).sort()
        });
        if( createdTeams.includes(teamkey) ) {
            alert('Team already created!');
            return;
        }
        const payload = {
            name: teamName,
            users: selectedUsers.map((u) =>({
                accountId: u.accountId,
                displayName: u.displayName
            })),
            manager: {
                accountId: selectedManager.accountId, 
                displayName: selectedManager.displayName
            },
             projects: selectedProjects.map((p) => ({
                id: p.id,
                key: p.key,
                name: p.name
            })),
            customers: selectedCustomers.map(c =>   ({ 
                accountId: c.accountId, 
                displayName: c.displayName 
            }))
        };
        // alert('Team created successfully');
        // setShowModal(false);
        // setTeamName('');
        // setSelectedUsers([]);
        // setManager(null);
    try{
        await invoke('createTeam', {
            name: teamName,
            manager: { accountId: selectedManager.accountId, 
                       displayName: selectedManager.displayName 
            },
            users: selectedUsers.map(u => 
                ({ accountId: u.accountId, 
                    displayName: u.displayName })),
            projects: selectedProjects.map((p) => ({
                id: p.id,
                key: p.key,
                name: p.name
            })),
            customers: selectedCustomers.map(c =>   ({ 
                accountId: c.accountId, 
                displayName: c.displayName }))
        });
             setShowModal(false);
            setTeamName('');
            setSelectedUsers([]);
            setSelectedManager(null);
            setSelectedProjects([]);
            setSelectedCustomers([]);
            // setUserSearch('');
            setManagerSearch('');
            setProjectSearch('');
            // setCustomerSearch('');
             const updatedTeams = await invoke('getTeams');
            if (updatedTeams?.length > 0) {
                setCreatedTeams(updatedTeams);
            }
            if (updatedTeams?.length > 0) {
                setCreatedTeams(updatedTeams);
            }
 
            // ✅ show alert AFTER modal closes and teams refresh
            alert('✅ Team created successfully!');
            setMessage('Team created successfully!');
            setTimeout(() => setMessage(''), 3000);
 
        } catch (e) {
            console.error("createTeam failed:", e);
            alert("❌ Failed to create team: " + e.message);
        }
    };
        
            // await invoke('createTeam', payload);
            // setCreatedTeams(prev => [...prev, { name: teamName,  /// was added earlier to the code
            //     manager: {
            //         accountId: selectedManager.accountId,
            //         displayName: selectedManager.displayName
            //     },
            //     users: selectedUsers.map(u => ({
            //         accountId: u.accountId,
            //         displayName: u.displayName
            //     })),
            //     projects: selectedProjects.map(p => ({
            //         id: p.id,
            //         key: p.key,
            //         name: p.name
            //     })),
            //     customers: selectedCustomers.map(c => ({
            //         accountId: c.accountId,
            //         displayName: c.displayName
            //     }))
            // }]);
            // setShowModal(false);
            // alert('Team created successfully');
           
            // setTeamName('');
            // setSelectedUsers([]);
            // setSelectedManager(null);   
    //};

    //NEW: Update existing team
    const handleUpdateTeam = async () => {
        if (!teamName.trim()) { alert('Team name is required'); return; }
        if (selectedUsers.length === 0) { alert('Select at least one user'); return; }
        if (selectedProjects.length === 0) { alert('Select at least one project'); return; }
        if (!selectedManager) { alert('Select a manager'); return; }
 
        try {
            await invoke('updateTeam', {
                id: editingTeam.id,
                name: teamName,
                manager: { accountId: selectedManager.accountId, displayName: selectedManager.displayName },
                users: selectedUsers.map(u => ({ accountId: u.accountId, displayName: u.displayName })),
                projects: selectedProjects.map(p => ({ id: p.id, key: p.key, name: p.name })),
                customers: selectedCustomers.map(c => ({ accountId: c.accountId, displayName: c.displayName }))
            });
 
            setShowModal(false);
            resetForm();
            await refreshTeams();
            alert('✅ Team updated successfully!');
            setMessage('Team updated successfully!');
            setTimeout(() => setMessage(''), 3000);
 
        } catch (e) {
            console.error("updateTeam failed:", e);
            alert("❌ Failed to update team: " + e.message);
        }
    };


    // delete team
    const handleDeleteTeam = async (index) => {
        // setCreatedTeams(prev => prev.filter((_, i) => i !== index));
        // setMessage('Team deleted successfully'); temporary front-end delete
        const team = createdTeams[index];
    
    // confirm before delete
        if (!window.confirm(`Delete team "${team.name}"?`)) return;
        try {
            await invoke('deleteTeam', { id: team.id }); // del from DB
            setCreatedTeams(prev => prev.filter((_, i) => i !== index));// del from UI
            setMessage('Team deleted successfully');
            setTimeout(() => setMessage(''), 3000);
        } catch (e) {
            console.error("deleteTeam failed:", e);
            alert("❌ Failed to delete team: " + e.message);
        }
    };
    // const filteredUsers = users.filter((user) =>
    //     user.displayName.toLowerCase().includes(userSearch.toLowerCase())
    // );
    const filteredManagers = users.filter((user) =>
        user.displayName.toLowerCase().includes(managerSearch.toLowerCase())
    );
    const filteredProjects = projects.filter((project) =>
        project.name.toLowerCase().includes(projectSearch.toLowerCase())
    );
    // const filteredCustomers = users.filter(c =>
    //     c.displayName.toLowerCase().includes(customerSearch.toLowerCase())
    // );
    const tagColors= ['#e8f0fe', '#fce8e6', '#e6f4ea', '#fef7e0', '#f3e8fd'];
    const tagTextColors = ['#1a73e8', '#d93025', '#1e8e3e', '#f9ab00', '#7b1fa2'];

    return (
        <div className="container">
             <div className="header-row">
                <div>
                    <h2 className="section-title">Teams</h2>
                    <p className="section-subtitle">Create teams with assigned managers, customers and approval settings.</p>
                </div>
            <button className="create-btn" onClick={() => setShowModal(true)}>
                + CREATE TEAM
            </button> 
            </div>

            {message && <div className="success-msg">{message}</div>}

            {/*createdTeams.length > 0 &&()*/ }
                <>
                    <div className="stats-row">
                        <div className="stat-card stat-blue">
                            <span className="stat-icon">👥</span>
                            <div>
                                <div className="stat-number">{createdTeams.length}</div>
                                <div className="stat-label">TOTAL TEAMS</div>
                            </div>
                        </div>
                        <div className="stat-card stat-yellow">
                            <span className="stat-icon">📁</span>
                            <div>
                                <div className="stat-number">{createdTeams.length}</div>
                                <div className="stat-label">PROJECTS LINKED</div>
                            </div>
                        </div>
                        <div className="stat-card stat-green">
                            <span className="stat-icon">✅</span>
                            <div>
                                {/* <div className="stat-number"></div> */}
                                <div className="stat-label">AVG APPROVALS</div>
                            </div>
                        </div>
                    </div>
 
                    {/* ── Team cards grid ── */}
                    <div className="teams-grid">
                        {createdTeams.map((team, index) => (
                            <div key={index} className="team-card">
                                <div className="team-card-header">
                                    <div className="team-avatar">
                                        {team.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="team-name">{team.name}</div>
                                        <div className="team-member-count">{team.users.length} member{team.users.length !== 1 ? 's' : ''}</div>
                                    </div>
                                    <div className="card-actions">
                                        <button className="edit-btn" onClick={()=> handleEditTeam(team)}>✎ Edit</button>
                                        <button className="delete-btn" onClick={() => handleDeleteTeam(index)}>✕</button>
                                    </div>
                                </div>
 
                                <div className="team-card-body">
                                    <div className="detail-row">
                                        <span className="detail-label">Members</span>
                                        <span className="detail-value members-chips">
                                            {team.users.map((u, i) => (
                                                <span
                                                    key={u.accountId}
                                                    className="member-chip"
                                                    style={{
                                                        background: tagColors[i % tagColors.length],
                                                        color: tagTextColors[i % tagTextColors.length]
                                                    }}
                                                >
                                                    {u.displayName}
                                                </span>
                                            ))}
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Projects</span>
                                        <span className="detail-value members-chips">
                                            {team.projects?.length > 0
                                                ? team.projects.map((p, i) => (
                                                    <span key={p.id} className="member-chip"
                                                    style={{ background: tagColors[i % tagColors.length], color: tagTextColors[i % tagTextColors.length] }}>
                                                {p.name}
                                                    </span>
                                            ))
                                        : <span className="project-tag">—</span>
                                    }
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Manager</span>
                                        <span className="detail-value">{team.manager.displayName}</span>
                                    </div>
                                    
                                    <div className="detail-row">
                                         <span className="detail-label">Customer</span>
                                        <span className="detail-value members-chips">
                                        {team.customers?.length > 0
                                        ? team.customers.map((c, i) => (
                                        <span key={c.accountId} className="member-chip"
                                                style={{ background: tagColors[i % tagColors.length], color: tagTextColors[i % tagTextColors.length] }}>
                                                    {c.displayName}
                                        </span>
                                        ))
                                        : <span>—</span>
                                        }
                                        </span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">Approvals</span>
                                        <span className="detail-value">
                                            {/* <span className="approval-badge">1 required</span> */}
                                        </span>
                                    </div>
                                </div>   {/* ending of card body */}
                            </div>
                        ))}
                    </div>
                </>
            {/*}) */}
            
 




            {showModal && ( //modal
                <div className="modal">
                    <div className="modal-content">
                        <h2>Create Team</h2>
                        <input
                            type="text"
                            placeholder="Enter team name"
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                        />

                        <h3>Select Users</h3>
                        {/* <input type="text" placeholder="Search users..."  value={userSearch} onChange={(e) => setUserSearch(e.target.value)} className="search-input"/>
                            <div className="user-list">
                            {filteredUsers.map((user) => (
                                <div key={user.accountId} onClick={() => toggleUser(user)}>
                                    <input
                                        type="checkbox"
                                        checked={selectedUsers.some(
                                            (u) => u.accountId === user.accountId
                                        )}
                                        readOnly
                                    />
                                    {user.avatarUrls?.['48x48'] && (
                                        <img className="user-avatar" src={user.avatarUrls?.['48x48']} alt={user.displayName} />
                                    )}
                                    {user.displayName}
                                </div>
                            ))}
                        </div> */}
                            <select multiple className="select-input-multiple"
                                value={selectedUsers.map(u => u.accountId)}
                                    onChange={(e) => {
                                        const selectedOptions = Array.from(e.target.selectedOptions);
                                        const selected = selectedOptions.map(opt => users.find(u => u.accountId === opt.value)).filter(Boolean);
                                        setSelectedUsers(selected);
                                    }}
                                >
                                {users.map((user) => (
                                <option key={user.accountId} value={user.accountId}>
                                    {user.displayName}</option>))}
                                </select>
                            <small className="select-hint">Hold Ctrl (Windows) or Cmd (Mac) to select multiple</small>
                        
                        <h3>Select Manager</h3>
                        {/* <input type="text" placeholder="Search manager..." 
                            value={managerSearch} 
                            onChange={(e) => setManagerSearch(e.target.value)}
                            className="search-input"
                        /> */}
                        <select 
                            value={selectedManager?.accountId || ''}
                            onChange={(e) => {
                                const selected = users.find(
                                    (u) => u.accountId === e.target.value
                                );
                                setSelectedManager(selected);
                            }}
                        >
                            <option value="">Select Manager</option>
                            {users.map((user) => (
                                <option key={user.accountId} value={user.accountId}>
                                    {user.displayName}
                                </option>
                            ))}
                        </select>
                    <h3>Select Projects</h3>
                        <input type="text" placeholder="Search projects..."
                            value={projectSearch}
                            onChange={(e) => setProjectSearch(e.target.value)}
                            className="search-input"/>

                        <div className="user-list">
                                {filteredProjects.map((project) => (
                             <div key={project.id} onClick={() => toggleProject(project)}>
                          <input type="checkbox"
                            checked={selectedProjects.some(
                            (p) => p.id === project.id )}
                            readOnly />

                      {project.avatarUrls?.['48x48'] && (
                        <img
                            className="user-avatar"
                             src={project.avatarUrls['48x48']}
                           alt={project.name}
                             />
                            )}

                          {project.name}
                          </div>
                           ))}
                   </div>   
                        <h3>Select Customers</h3>
                        {/* <input type="text" placeholder="Search customers*" 
                            value={customerSearch} 
                            onChange={(e) => setCustomerSearch(e.target.value)}
                            className="search-input"
                        />
                        <div className="user-list">
                            {filteredCustomers.map((customer) => (
                                <div key={customer.accountId} onClick={() => toggleCustomer(customer)}>
                                    <input
                                        type="checkbox"
                                        checked={selectedCustomers.some(
                                            (c) => c.accountId === customer.accountId
                                        )}
                                        readOnly
                                    />
                                    {customer.avatarUrls?.['48x48'] && (
                                        <img className="user-avatar" 
                                        src={customer.avatarUrls?.['48x48']} 
                                        alt={customer.displayName} />
                                    )}
                                    {customer.displayName}
                                </div>
                            ))}
                        </div> */}
                        <select multiple className="select-input-multiple"
                            value={selectedCustomers.map(c => c.accountId)}
                                onChange={(e) => {
                                const selectedOptions = Array.from(e.target.selectedOptions);
                                const selected = selectedOptions.map(opt =>
                                users.find(u => u.accountId === opt.value)).filter(Boolean);
                                setSelectedCustomers(selected);
                    }}
                        >
                        {users.map((user) => (
                            <option key={user.accountId} value={user.accountId}>
                            {user.displayName}</option>))}
                        </select>
                        <small className="select-hint">Hold Ctrl (Windows) or Cmd (Mac) to select multiple</small>

                        {/* <button onClick={handleCreateTeam}>Submit</button> */}

                         <button onClick={editingTeam ? handleUpdateTeam : handleCreateTeam}>
                            {editingTeam ? 'Update Team' : 'Submit'}
                        </button>
                        <button onClick={() => {setShowModal(false); resetForm();}}>Cancel</button>
                    </div> 
                </div>
            )}
         </div>
    );
}

export default App;
