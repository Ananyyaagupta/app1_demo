import { migrationRunner } from '@forge/sql';

const DROP_TEAMS_TABLE = `DROP TABLE IF EXISTS teams`;
const DROP_TEAM_MEMBERS_TABLE = `DROP TABLE IF EXISTS team_members`;

const CREATE_TEAMS_TABLE = `
    CREATE TABLE IF NOT EXISTS teams (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        manager_id VARCHAR(255),
        manager_name VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

const CREATE_TEAM_MEMBERS_TABLE = `
    CREATE TABLE IF NOT EXISTS team_members (
        id VARCHAR(255) PRIMARY KEY,
        team_id VARCHAR(255) NOT NULL,
        user_id VARCHAR(255) NOT NULL,
        display_name VARCHAR(255) ,
        FOREIGN KEY (team_id) REFERENCES teams(id) ON DELETE CASCADE
    )`;

// export const applyMigrations = async () => {
//     try {
//         const result = await migrationRunner
//             .enqueue('final001_create_teams',            CREATE_TEAMS_TABLE)
//             .enqueue('final002_create_team_members',     CREATE_TEAM_MEMBERS_TABLE)
//             .run();
//         console.log('[applyMigrations] Done:', JSON.stringify(result));
//     } catch (e) {
//         console.error('[applyMigrations] Error:',JSON.stringify(e, Object.getOwnPropertyNames(e)));
//         throw e;
//     }
// };
const ADD_CUSTOMER_COLUMN = `
    ALTER TABLE teams ADD COLUMN customer_id VARCHAR(255)`;
 
const ADD_CUSTOMER_NAME_COLUMN = `
    ALTER TABLE teams ADD COLUMN customer_name VARCHAR(255)`;
 
const ADD_PROJECT_ID_COLUMN = `
    ALTER TABLE teams ADD COLUMN project_id VARCHAR(255)`;
 
const ADD_PROJECT_NAME_COLUMN = `
    ALTER TABLE teams ADD COLUMN project_name VARCHAR(255)`;
 
export const applyMigrations = async () => {
    try {
        const result = await migrationRunner
            .enqueue('final001_create_teams',            CREATE_TEAMS_TABLE)
            .enqueue('final002_create_team_members',     CREATE_TEAM_MEMBERS_TABLE)
            // ✅ NEW migrations — never rename or remove old ones above
            .enqueue('final003_add_customer_id',         ADD_CUSTOMER_COLUMN)
            .enqueue('final004_add_customer_name',       ADD_CUSTOMER_NAME_COLUMN)
            .enqueue('final005_add_project_id',          ADD_PROJECT_ID_COLUMN)
            .enqueue('final006_add_project_name',        ADD_PROJECT_NAME_COLUMN)
            .run();
        console.log('[applyMigrations] Done:', JSON.stringify(result));
    } catch (e) {
        console.error('[applyMigrations] Error:', JSON.stringify(e, Object.getOwnPropertyNames(e)));
        throw e;
    }
};
 