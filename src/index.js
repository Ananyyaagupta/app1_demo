import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';
// import { kvs } from '@forge/kvs';
import { sql } from '@forge/sql';
import { applyMigrations } from './sql/migration';
const resolver = new Resolver();

// resolver.define('getUsers', async () => {
//     const response= await api.asApp().requestJira(
//         route`/rest/api/3/users/search?startAt=0&maxResults=1000`
//     );
//     const data= await response.json();
//     const filteredUsers= data.filter(user =>user.accountType === "atlassian");
//     return filteredUsers;
// });
// resolver.define('getUserDetails', async({payload}) => {
//     const { accountId }= payload;
//     const response = await api.asApp().requestJira(
//         route`/rest/api/3/user?accountId=${accountId}`
//     );

//     const data = await response.json();

//     return data;
// });
// resolver.define('saveUser', async ({payload}) =>{
//     const {accountId}= payload;
//     await kvs.set('selectedUser', accountId);
//     return "user saved";
// });
// resolver.define('getSavedUser', async () =>{
//     const user= await kvs.get('selectedUser');
//     console.log("Stored user:", user);
//     return user;
// });

// resolver.define('createTeam', async ({ payload }) => {
//     const { name, users, manager } = payload;

//     if (!name) {
//         throw new Error('Team name is required');
//     }

//     const teamId = `team-${Date.now()}`;

    // const teamData = {
    //     id: teamId,
    //     name,
    //     users,
    //     manager,
    //     createdAt: new Date().toISOString()
    // };

    // Get existing teams
    // const existingTeams = (await kvs.get('teams')) || [];

    // // Add new team
    // existingTeams.push(teamData);

    // // Save back to KVS
    // await kvs.set('teams', existingTeams);

    // Insert into teams table
//     await sql`
//         INSERT INTO teams (id, name, manager, created_at)
//         VALUES (${teamId}, ${name}, ${manager}, ${new Date().toISOString()})
//     `;

//     // Insert users into team_members table
//     for (const userId of users) {
//         await sql`
//             INSERT INTO team_members (id, team_id, user_id)
//             VALUES (${`${teamId}-${userId}`}, ${teamId}, ${userId})
//         `;
//     }
//     //return teamData;  
//     return {id: teamId, name, users, manager};
// });

/* ---------------- OPTIONAL: GET TEAMS ---------------- */

// resolver.define('getTeams', async () => {
//     // return (await kvs.get('teams')) || [];
//     const result = await sql`SELECT * FROM teams`;
//     return result.rows;
// });
// resolver.define('getTeamDetails', async ({ payload }) => {
//     const { teamId } = payload;

//     const team = await sql`
//         SELECT * FROM teams WHERE id = ${teamId}
//     `;

//     const members = await sql`
//         SELECT user_id FROM team_members WHERE team_id = ${teamId}
//     `;

//     return {
//         team: team.rows[0],
//         users: members.rows.map(m => m.user_id)
//     };
// });

// export const handler = resolver.getDefinitions();

// export const runMigration = async () => {
//     await applyMigrations();
// }



/// --- new code --- ///
resolver.define('getUsers', async () => {
    try {
        const response = await api.asUser().requestJira(
            route`/rest/api/3/users/search?startAt=0&maxResults=1000`
        );

        const data = await response.json();

    
        return data
            .filter(user => user.accountType === "atlassian")
            .map(user => ({
                accountId: user.accountId,
                displayName: user.displayName,
                avatarUrls: user.avatarUrls
            }));

    } catch (error) {
        console.error("getUsers error:", error);
        return [];
    }
});
//project section
resolver.define('getProjects', async () => {
  try {
    const response = await api.asApp().requestJira(
      route`/rest/api/3/project`
    );

    const data = await response.json();

    return data.map(project => ({
      id: project.id,
      key: project.key,
      name: project.name,
      avatarUrls: project.avatarUrls
    }));

  } catch (error) {
    console.error("getProjects error:", error);
    return [];
  }
});


//CREATE TEAM 

resolver.define('createTeam', async ({ payload }) => {
    try {
        console.log("createTeam :running migration");
        await applyMigrations();
        console.log("createTeam :migration done");
        const { name, users, manager, customers, projects } = payload ?? {};
        customers?.[0]?.accountId && console.log("Customer ID:", customers[0].accountId);
        projects?.[0]?.id && console.log("Project ID:", projects[0].id);

        if (!name?.trim()) {
            throw new Error('Team name is required');
        }
        if (!users || users.length === 0) throw new Error('Select users');
        if (!manager?.accountId) throw new Error('Select manager');

        const teamId = `team-${Date.now()}`;
        //  await applyMigrations(); // ensure tables exist

        await sql
            .prepare(`
                INSERT INTO teams (id, name, manager_id, manager_name,customer_id, customer_name, project_id, project_name, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `)
            .bindParams(teamId, name.trim(), manager.accountId, manager.displayName,
                        customers?.[0]?.accountId ?? null,
                        customers?.[0]?.displayName ?? null,
                        projects?.[0]?.id ?? null,
                        projects?.[0]?.name ?? null, 
                        new Date().toISOString())
            .execute();

        for (const user of users) {
            await sql
                .prepare(`
                    INSERT INTO team_members (id, team_id, user_id, display_name)
                    VALUES (?, ?, ?, ?)
                `)
                .bindParams(`${teamId}-${user.accountId}`, teamId, user.accountId, user.displayName)
                .execute();
        }

        return { id: teamId };

    } catch (error) {
        console.error("createTeam error:", error);
        throw error;
    }
});
// delete team
resolver.define('deleteTeam', async ({ payload }) => {
    try {
        const { id } = payload ?? {};
        if (!id) throw new Error('Team id is required');

        // members delete first due to foreign key constraint
        await sql.prepare(`DELETE FROM team_members WHERE team_id = ?`)
            .bindParams(id)
            .execute();

        await sql.prepare(`DELETE FROM teams WHERE id = ?`)
            .bindParams(id)
            .execute();

        return { success: true };
    } catch (e) {
        console.error("deleteTeam error:", e);
        throw e;
    }
});
// update team
resolver.define('updateTeam', async ({ payload }) => {
    try {
        const { id, name, users, manager, projects, customers } = payload ?? {};
        if (!id) throw new Error('Team id is required');
        if (!name?.trim()) throw new Error('Team name is required');
        if (!manager?.accountId) throw new Error('Manager is required');

        await sql
            .prepare(`UPDATE teams SET name=?, manager_id=?, manager_name=?,
                customer_id=?, customer_name=?, project_id=?, project_name=? WHERE id=?`)
            .bindParams(
                name, manager.accountId, manager.displayName,
                customers?.[0]?.accountId ?? null,
                customers?.[0]?.displayName ?? null,
                projects?.[0]?.id ?? null,
                projects?.[0]?.name ?? null,
                id
            ).execute();

        await sql.prepare(`DELETE FROM team_members WHERE team_id=?`)
            .bindParams(id).execute();

        for (const user of users) {
            await sql.prepare(`INSERT INTO team_members (id, team_id, user_id, display_name) VALUES (?,?,?,?)`)
                .bindParams(`${id}-${user.accountId}`, id, user.accountId, user.displayName)
                .execute();
        }
        return { success: true };
    } catch (e) {
        console.error("updateTeam error:", e);
        throw e;
    }
}); 

//GET TEAMS

// resolver.define('getTeams', async () => {
//     const result = await sql.prepare(`SELECT * FROM teams`).execute();
//     return result.rows;
// });
resolver.define('getTeams', async () => {
    const teamsResult = await sql.prepare(`SELECT * FROM teams`).execute();
    const teams = teamsResult.rows;

    const enriched = await Promise.all(
        teams.map(async (team) => {
            const membersResult = await sql
                .prepare(`SELECT user_id, display_name FROM team_members WHERE team_id = ?`)
                .bindParams(team.id)
                .execute();

            return {
                id: team.id,
                name: team.name,
                manager: {
                    accountId: team.manager_id,
                    displayName: team.manager_name
                },
                customers: team.customer_id ? {         //  new
                    accountId: team.customer_id,
                    displayName: team.customer_name
                } : [],
                projects: team.project_id ? {           // new
                    id: team.project_id,
                    name: team.project_name
                } : [],
                users: membersResult.rows.map(m => ({
                    accountId: m.user_id,
                    displayName: m.display_name
                }))
            };
        })
    );

    return enriched;
});

resolver.define('getTeamDetails', async ({ payload }) => {
    const { teamId } = payload ?? {};

    const team = await sql.prepare(`
        SELECT * FROM teams WHERE id = ?
    `).bindParams(teamId).execute();

    const members = await sql.prepare(`
        SELECT user_id, display_name FROM team_members WHERE team_id = ?`).bindParams(teamId).execute();
    const t = teamResult.rows[0];
    return {
        // team: team.rows[0],
        // users: members.rows.map(m => ({
        //     accountId: m.user_id,
        //     displayName: m.display_name}))
        id: t.id,
        name: t.name,
        manager: {
            accountId: t.manager_id,
            displayName: t.manager_name
        },
        customers: t.customer_id ? {                    //new
            accountId: t.customer_id,
            displayName: t.customer_name
        } : [],
        projects: t.project_id ? {                      // new
            id: t.project_id,
            name: t.project_name
        } : [],
        users: members.rows.map(m => ({
            accountId: m.user_id,
            displayName: m.display_name
        }))
    };
});

//MIGRATION 

resolver.define('runMigration', async () => { // FOR FRONTEND TESTING ONLY USED BY invoke('runMigration')
    console.log("Running migration from resolver...");
    await applyMigrations();
    return "Migration done";
});

//EXPORT

export const handler = resolver.getDefinitions();
export const runMigration = async () => { // for manifest migration trigger
    console.log("Running migration from export...");
    await applyMigrations();
};
