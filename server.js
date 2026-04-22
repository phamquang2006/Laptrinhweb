const express = require("express");
const sql = require("mssql");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

const dbServer = process.env.DB_SERVER || "localhost";
const dbPort = Number(process.env.DB_PORT || 1433);
const dbName = (process.env.DB_NAME || "tracuudiemthidh").trim();
const dbUser = process.env.DB_USER || "sa";
const dbPassword = process.env.DB_PASSWORD || "123456";
const dbInstance = process.env.DB_INSTANCE || "";

function createSqlConfig({ useInstance = false, instanceName = "", usePort = true } = {}) {
    const cfg = {
        user: dbUser,
        password: dbPassword,
        server: dbServer,
        database: dbName,
        options: {
            encrypt: false,
            trustServerCertificate: true,
            ...(useInstance && instanceName ? { instanceName } : {})
        }
    };

    if (usePort) {
        cfg.port = dbPort;
    }

    return cfg;
}

let poolPromise;
async function getPool() {
    if (!poolPromise) {
        const baseConfig = createSqlConfig({
            useInstance: !!dbInstance,
            instanceName: dbInstance,
            usePort: !dbInstance
        });

        poolPromise = sql.connect(baseConfig).catch(async (firstErr) => {
            const msg = String(firstErr.message || "");
            const shouldFallback = !dbInstance && /1433|Could not connect|ELOGIN|ESOCKET/i.test(msg);

            if (!shouldFallback) {
                throw firstErr;
            }

            const fallbackConfig = createSqlConfig({
                useInstance: true,
                instanceName: "SQLEXPRESS",
                usePort: false
            });

            return sql.connect(fallbackConfig);
        });
    }
    return poolPromise;
}

function formatDbError(err) {
    const msg = String(err.message || "Loi ket noi SQL Server");
    if (/Login failed for user/i.test(msg) || /ELOGIN/i.test(String(err.code || ""))) {
        return "SQL da ket noi duoc nhung tai khoan bi tu choi. Hay kiem tra SQL Authentication mode, user/password (DB_USER/DB_PASSWORD), va trang thai login 'sa'.";
    }
    if (/Failed to connect to .*1433|Could not connect/i.test(msg)) {
        return "Khong ket noi duoc SQL Server qua TCP 1433. Hay bat TCP/IP trong Protocols for SQLEXPRESS (hoac MSSQLSERVER), mo port 1433, restart dich vu SQL Server, hoac dat DB_INSTANCE=SQLEXPRESS.";
    }
    return msg;
}

// LOGIN
app.post("/login", async (req, res) => {
    const username = (req.body?.username || "").trim();
    const password = (req.body?.password || "").trim();

    if (!username || !password) {
        return res.status(400).json({ message: "Thiếu tài khoản hoặc mật khẩu" });
    }

    try {
        const pool = await getPool();
        const request = pool.request();
        request.input("username", sql.NVarChar, username);
        request.input("password", sql.NVarChar, password);

        const result = await request.query(`
            SELECT TOP 1 *
            FROM taikhoan
            WHERE LTRIM(RTRIM(username)) = @username
              AND LTRIM(RTRIM(password)) = @password
        `);

        if (result.recordset.length > 0) {
            res.json({ message: "OK" });
        } else {
            res.status(401).json({ message: "Sai tài khoản" });
        }

    } catch (err) {
        res.status(500).json({ message: formatDbError(err) });
    }
});

// LẤY THÍ SINH
app.get("/thisinh", async (req, res) => {
    try {
        const pool = await getPool();
        const result = await pool.request().query("SELECT * FROM thisinh");
        res.json(result.recordset);
    } catch (err) {
        res.status(500).json({ message: formatDbError(err) });
    }
});

app.listen(3000, () => {
    console.log("Server chạy tại http://localhost:3000");
});