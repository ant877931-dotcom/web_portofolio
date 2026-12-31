export const profileData = {
  name: 'Muhammad Royyan',
  role: 'Software, AI & Embedded IoT Systems Engineer',
  availability: 'Available Mid-Jan 2027 • 20–30 hrs/wk Remote (UTC+7)',
  headlinePrefix: 'Full-Stack to',
  headlineAccent: 'Silicon.',
  subtext:
    'Go & Python backends, Edge Computer Vision, and offline-first ESP32 / Raspberry Pi systems.',
  email: 'mroyyan155@gmail.com',
  githubUrl: 'https://github.com/MuhammadRoyyan354',
  githubHandle: '@MuhammadRoyyan354',
  cvUrl: '/cv.html',
  locationMeta: 'Bangka Belitung, Indonesia • UTC+7 (US East Coast Morning Overlap)',
  heroBadges: [
    { id: 'systems', label: '4+ Production Systems' },
  ],
  signalStrip: [
    { value: '600 det/frame', label: 'YOLO26s Edge' },
    { value: '2x Caddy HA', label: 'Go WAF Proxy' },
    { value: '4 Flutter Apps', label: 'Mobile & AI' },
    { value: '1 EKSAKTA Paper', label: 'CV Research' },
  ],
};

export const bentoTilesMeta = {
  vision: {
    id: 'vision',
    title: 'Edge Computer Vision',
    repo: 'ta_project / watch_you',
    summary: 'Real-time YOLO detection, tracking, and multi-cam edge NVR.',
    tags: ['YOLO26s 960px', 'ByteTrack', 'Raspberry Pi'],
  },
  security: {
    id: 'security',
    title: 'High-Availability Security Proxy',
    repo: 'sentinel_gateway',
    summary: 'Go reverse proxy mitigating RUDY & SSRF at zero downtime.',
    tags: ['Go', 'Caddy HA', 'Redis / Prom'],
  },
  hardware: {
    id: 'hardware',
    title: 'Offline-First Hardware Edge',
    repo: 'aeroponik-ai',
    summary: 'Autonomous ESP32 control loop with resilient local telemetry queueing.',
    tags: ['ESP32', 'FastAPI', 'Offline Fallback'],
  },
  mobile: {
    id: 'mobile',
    title: 'Shipped Flutter Applications',
    repo: '4 Flutter Apps',
    summary: 'Four shipped Flutter apps spanning vision diagnostics and LLM workflows.',
    tags: ['Flutter', 'Dart', 'TFLite', 'OpenAI API'],
  },
};

export const projectsData = [
  {
    id: 'ta-project',
    title: 'Fish Fry Counting & Telemetry',
    subtitle: 'ta_project',
    oneLiner: 'Real-time edge counting rig syncing Raspberry Pi vision to a VPS dashboard.',
    metrics: ['YOLO26s 960px', '600 det/frame', 'ByteTrack + VPS'],
    keyMetrics: [
      { value: '600/frame', label: 'Peak Detections' },
      { value: '960px', label: 'YOLO26s NCNN FP16' },
      { value: 'ByteTrack', label: 'Hysteresis Count' },
    ],
    accent: 'cyan',
    visualType: 'vision',
    githubUrl: 'https://github.com/MuhammadRoyyan354',
    repoVisibility: 'private',
    repoNote: 'Private production repository — architecture walkthrough and code samples available on request.',
    flow: [
      {
        label: 'Channel Camera',
        shortLabel: 'Camera',
        sub: '960px Stream',
        protocol: 'CSI / RTSP · 960px',
        metric: '30 FPS fixed-exposure',
        detail: 'Captures top-down fry channel video at 960px resolution with locked exposure to suppress water-glare false positives.',
      },
      {
        label: 'Raspberry Pi Edge',
        shortLabel: 'RPi Edge',
        sub: 'YOLO26s + NCNN FP16',
        protocol: 'NCNN FP16 · ARM64',
        metric: '≤600 det/frame',
        detail: 'Runs quantized YOLO26s inference locally on Raspberry Pi with zero cloud round-trip dependency during dense schooling.',
      },
      {
        label: 'StreamLineCounter',
        shortLabel: 'LineCounter',
        sub: 'ByteTrack Hysteresis',
        protocol: 'ByteTrack · Dual-Zone',
        metric: 'Zero double-count',
        detail: 'Tracks persistent object IDs across a hysteresis band so turbulent or oscillating fry never trigger duplicate increments.',
      },
      {
        label: 'X-API-Key Sync',
        shortLabel: 'HTTPS Sync',
        sub: 'Batched HTTPS',
        protocol: 'HTTPS · X-API-Key',
        metric: 'Idempotent retry',
        detail: 'Flushes signed session deltas and edge heartbeats in compact batches; queues locally if upstream connectivity drops.',
      },
      {
        label: 'VPS Dashboard',
        shortLabel: 'VPS Hub',
        sub: 'Live Count & Logs',
        protocol: 'FastAPI · Ubuntu VPS',
        metric: 'Real-time audit log',
        detail: 'Persists verified hatch totals, renders live operator telemetry, and flags stale edge heartbeats automatically.',
      },
    ],
    specs: [
      {
        category: 'Vision Model',
        value: 'YOLO26s exported to NCNN FP16 at 960px input resolution for high recall on dense, sub-centimeter fry.',
      },
      {
        category: 'Tracking & Logic',
        value: 'ByteTrack multi-object association paired with a hysteresis-buffered StreamLineCounter to eliminate boundary jitter.',
      },
      {
        category: 'Telemetry Sync',
        value: 'Authenticated X-API-Key HTTPS batches push session counts and device health heartbeats to a central Ubuntu VPS.',
      },
      {
        category: 'Verification',
        value: 'Sustains up to 600 detections/frame on edge hardware; methodology grounded in co-authored EKSAKTA CV research.',
      },
    ],
    snippet: {
      filename: 'edge/stream_line_counter.py',
      language: 'Python',
      caption: 'ByteTrack + hysteresis dead-band preventing duplicate counts on oscillating fry',
      code: `class StreamLineCounter:
    def __init__(self, line_y: int, margin: int = 14):
        self.upper, self.lower = line_y - margin, line_y + margin
        self.state, self.total = {}, 0

    def update(self, tracks) -> int:
        # tracks: ByteTrack outputs [(track_id, cx, cy), ...]
        for tid, _, cy in tracks:
            prev = self.state.get(tid)
            if cy < self.upper:
                self.state[tid] = "ABOVE"
            elif cy > self.lower and prev == "ABOVE":
                self.state[tid] = "COUNTED"
                self.total += 1
        return self.total`,
    },
    bullets: [
      'Hysteresis-buffered StreamLineCounter with ByteTrack prevents double-counting dense fish fry up to 600 det/frame.',
      'Optimized YOLO26s inference at 960px input resolution for high recall on small, fast-moving targets.',
      'Authenticated X-API-Key telemetry pipeline syncs session counts and health heartbeats to a central Ubuntu VPS.',
    ],
    stack: ['Python', 'YOLO26s', 'ByteTrack', 'NCNN FP16', 'Raspberry Pi', 'FastAPI', 'Ubuntu VPS'],
  },
  {
    id: 'sentinel-gateway',
    title: 'Sentinel Gateway & lms-v2',
    subtitle: 'sentinel_gateway',
    oneLiner: 'High-availability Go reverse proxy and multi-tenant SaaS WAF behind Caddy HA.',
    metrics: ['Go + Caddy HA', '60s Soak Tested', 'Ed25519 + Redis'],
    keyMetrics: [
      { value: '0%', label: 'Failover Downtime' },
      { value: '60s', label: 'Soak Tested' },
      { value: 'Ed25519', label: 'Stateless Auth' },
    ],
    accent: 'blue',
    visualType: 'security',
    githubUrl: 'https://github.com/MuhammadRoyyan354',
    repoVisibility: 'private',
    repoNote: 'Private production repository — architecture walkthrough and soak-test reports available on request.',
    flow: [
      {
        label: 'Client Traffic',
        shortLabel: 'Ingress',
        sub: 'TLS Termination',
        protocol: 'TLS 1.3 · HTTP/2',
        metric: 'Strict header cap',
        detail: 'Terminates public HTTPS traffic with tight header budgets and immediate rejection of malformed payloads.',
      },
      {
        label: 'Caddy HA (2x)',
        shortLabel: 'Caddy HA',
        sub: 'Active Failover',
        protocol: 'Active-Active · ACME',
        metric: '0% dropped reqs',
        detail: 'Dual Caddy reverse proxies maintain synchronized TLS certs and health-checked failover with zero downtime.',
      },
      {
        label: 'Go WAF Proxy',
        shortLabel: 'Go WAF',
        sub: 'RUDY / SSRF / CSRF',
        protocol: 'net/http · DialControl',
        metric: 'Sub-ms guard',
        detail: 'Enforces slow-body RUDY read deadlines, blocks RFC1918/link-local SSRF dials, and validates double-submit CSRF tokens.',
      },
      {
        label: 'Redis + Ed25519',
        shortLabel: 'Auth & Rate',
        sub: 'Rate Limit & Tokens',
        protocol: 'Ed25519 · Redis Lua',
        metric: 'Stateless verify',
        detail: 'Verifies Ed25519 session tokens in-process while enforcing sliding-window tenant quotas and Prometheus telemetry.',
      },
      {
        label: 'lms-v2 Origin',
        shortLabel: 'lms-v2',
        sub: 'Paddle / Midtrans',
        protocol: 'HTTPS · HMAC Webhooks',
        metric: 'Multi-tenant SaaS',
        detail: 'Serves tenant-isolated LMS workloads and verifies signed billing webhooks from Paddle and Midtrans.',
      },
    ],
    specs: [
      {
        category: 'Ingress & TLS',
        value: '2x active-active Caddy HA instances with automated TLS termination and seamless health-checked failover.',
      },
      {
        category: 'Mitigation',
        value: 'Custom Go WAF enforces RUDY slow-body timeouts, blocks private-CIDR SSRF dials, and validates CSRF tokens.',
      },
      {
        category: 'Auth & Metering',
        value: 'Stateless Ed25519 signed session verification paired with Redis sliding-window rate limits and Prometheus metrics.',
      },
      {
        category: 'Verification',
        value: 'Passed 60-second sustained soak testing with 0% downtime across active failover and Paddle/Midtrans webhook bursts.',
      },
    ],
    snippet: {
      filename: 'middleware/waf_guard.go',
      language: 'Go',
      caption: 'RUDY slow-body read deadline + private-CIDR SSRF dial guard',
      code: `func SafeDialControl(network, addr string, _ syscall.RawConn) error {
    host, _, err := net.SplitHostPort(addr)
    if err != nil { return err }
    ip := net.ParseIP(host)
    if ip != nil && (ip.IsPrivate() || ip.IsLoopback() || ip.IsLinkLocalUnicast()) {
        return errors.New("waf: blocked ssrf target")
    }
    return nil
}

func RudyGuard(next http.Handler, maxBody int64) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        rc := http.NewResponseController(w)
        _ = rc.SetReadDeadline(time.Now().Add(4 * time.Second))
        r.Body = http.MaxBytesReader(w, r.Body, maxBody)
        next.ServeHTTP(w, r)
    })
}`,
    },
    bullets: [
      'Custom Go WAF inspects headers, slowloris/RUDY body timing, CSRF tokens, and blocks internal SSRF targets.',
      'Stateless Ed25519 signed session verification paired with Redis sliding-window metering and Prometheus metrics.',
      'Multi-tenant lms-v2 backend processes verified Paddle and Midtrans billing webhooks under 60s soak testing.',
    ],
    stack: ['Go', 'Caddy HA', 'Redis', 'Prometheus', 'Docker', 'PostgreSQL/MySQL', 'WAF/Anti-SSRF'],
  },
  {
    id: 'aeroponik-ai',
    title: 'Aeroponik AI',
    subtitle: 'server.aeroponik.id',
    oneLiner: 'Autonomous pakcoy smart-farming network with ESP32 nodes and offline queuing.',
    metrics: ['ESP32 + RPi', 'FastAPI + YOLOv8s', 'Offline-First'],
    keyMetrics: [
      { value: '100%', label: 'Offline Control' },
      { value: 'ESP32+RPi', label: 'Dual-Tier Edge' },
      { value: 'SQLite', label: 'Auto-Flush Queue' },
    ],
    accent: 'emerald',
    visualType: 'hardware',
    githubUrl: 'https://github.com/MuhammadRoyyan354',
    repoVisibility: 'private',
    repoNote: 'Private production repository — firmware and FastAPI sync walkthrough available on request.',
    flow: [
      {
        label: 'ESP32 Sensors',
        shortLabel: 'ESP32',
        sub: 'Temp / Hum / Mist',
        protocol: 'I2C · GPIO · 20x4 LCD',
        metric: 'Deterministic loop',
        detail: 'Samples ambient sensors and executes local misting relay schedules with live 20x4 I2C LCD status independent of WAN.',
      },
      {
        label: 'RPi YOLOv8s',
        shortLabel: 'RPi Vision',
        sub: 'Leaf Health Vision',
        protocol: 'YOLOv8s · Local CV',
        metric: 'Canopy diagnostics',
        detail: 'Runs periodic pakcoy foliage inspection on Raspberry Pi to detect stress and leaf anomalies on-premise.',
      },
      {
        label: 'Offline Queue',
        shortLabel: 'SQLite WAL',
        sub: 'Local Control Loop',
        protocol: 'SQLite WAL · Buffer',
        metric: 'Zero telemetry loss',
        detail: 'Commits sensor frames and vision alerts to a durable local SQLite queue whenever rural internet drops.',
      },
      {
        label: 'X-API-Key Sync',
        shortLabel: 'Auto-Flush',
        sub: 'Auto-Flush on Link',
        protocol: 'HTTPS · X-API-Key',
        metric: 'Ordered replay',
        detail: 'Detects link restoration and drains pending SQLite records in chronological batches with backoff protection.',
      },
      {
        label: 'FastAPI VPS',
        shortLabel: 'FastAPI',
        sub: 'server.aeroponik.id',
        protocol: 'FastAPI · Ubuntu VPS',
        metric: 'Self-hosted origin',
        detail: 'Ingests flushed telemetry queues over X-API-Key endpoints on server.aeroponik.id with zero third-party cloud lock-in.',
      },
    ],
    specs: [
      {
        category: 'Actuation & UI',
        value: 'ESP32 firmware runs deterministic misting schedules with local 20x4 I2C LCD diagnostics even during total WAN outages.',
      },
      {
        category: 'Edge Vision',
        value: 'Raspberry Pi executes YOLOv8s/v9s pakcoy foliage inspection locally without streaming raw video over rural links.',
      },
      {
        category: 'Persistence',
        value: 'SQLite WAL ring-buffer queues telemetry offline and auto-flushes chronologically to FastAPI on link recovery.',
      },
      {
        category: 'Backend Origin',
        value: 'Self-hosted FastAPI service on Ubuntu VPS (server.aeroponik.id) secured via X-API-Key headers—zero Firebase.',
      },
    ],
    snippet: {
      filename: 'edge/sqlite_sync_worker.py',
      language: 'Python',
      caption: 'Offline-first SQLite queue draining to self-hosted FastAPI (zero Firebase)',
      code: `def flush_telemetry_queue(db: sqlite3.Connection, api_key: str) -> int:
    rows = db.execute(
        "SELECT id, payload FROM queue WHERE synced = 0 ORDER BY id LIMIT 25"
    ).fetchall()
    if not rows:
        return 0
    resp = httpx.post(
        "https://server.aeroponik.id/api/v1/telemetry/batch",
        headers={"X-API-Key": api_key},
        json={"events": [json.loads(p) for _, p in rows]},
        timeout=5.0,
    )
    resp.raise_for_status()
    db.executemany("UPDATE queue SET synced = 1 WHERE id = ?", [(r[0],) for r in rows])
    db.commit()
    return len(rows)`,
    },
    bullets: [
      'ESP32 actuator nodes run deterministic local misting schedules with 20x4 I2C LCD diagnostics independent of WAN.',
      'Raspberry Pi executes YOLOv8s pakcoy foliage inspection and buffers readings locally whenever internet drops.',
      'FastAPI backend on server.aeroponik.id ingests flushed telemetry queues over X-API-Key secured endpoints.',
    ],
    stack: ['ESP32', 'PlatformIO', 'C/C++', 'Raspberry Pi', 'YOLOv8s/v9s', 'FastAPI', 'SQLite', 'Ubuntu VPS'],
  },
  {
    id: 'watch-you-flutter',
    title: 'Watch You NVR & Flutter Suite',
    subtitle: 'watch_you + 4 Flutter Apps',
    oneLiner: 'Offline multi-camera YOLO anti-theft NVR plus four shipped Flutter applications.',
    metrics: ['Edge NVR + PTZ', '4 Flutter Apps', 'Telegram + OpenAI'],
    keyMetrics: [
      { value: '188/188', label: 'NVR Tests Passing' },
      { value: '10/10', label: 'Red-Team Audit' },
      { value: '4 Apps', label: 'Shipped Flutter' },
    ],
    accent: 'indigo',
    visualType: 'mobile',
    githubUrl: 'https://github.com/MuhammadRoyyan354',
    repoVisibility: 'private',
    repoNote: 'Private production repositories — selected Flutter and edge NVR demos available on request.',
    flow: [
      {
        label: 'RTSP + PTZ Cams',
        shortLabel: 'Multi-Cam',
        sub: 'Multi-Feed Edge',
        protocol: 'RTSP · ONVIF PTZ',
        metric: 'Tamper detection',
        detail: 'Ingests concurrent local RTSP streams with lens-occlusion/tamper detection and automated PTZ tracking slews.',
      },
      {
        label: 'YOLO + Whitelist',
        shortLabel: 'Edge NVR',
        sub: 'Face Verification',
        protocol: 'YOLOv8s/v9s · FaceID',
        metric: '188/188 tests',
        detail: 'Performs offline intruder detection, local face-whitelist verification, and anti-evasion zone checks.',
      },
      {
        label: 'Telegram Bot',
        shortLabel: 'Alerts',
        sub: 'Instant Clips',
        protocol: 'Telegram Bot API',
        metric: 'Sub-second alert',
        detail: 'Pushes annotated keyframe snapshots and short incident clips directly to owners with no cloud NVR fee.',
      },
      {
        label: 'Flutter Suite',
        shortLabel: '4 Apps',
        sub: '4 Shipped Apps',
        protocol: 'Flutter · Dart · Local',
        metric: 'Offline-first UI',
        detail: 'Ships lelescan_ai, PaceLab Pro, TRAPROLEET, and Smart_absention with local state persistence and PDF export.',
      },
      {
        label: 'OpenAI / APIs',
        shortLabel: 'AI & Sync',
        sub: 'Vision & Chat',
        protocol: 'TFLite · OpenAI · REST',
        metric: 'Hybrid inference',
        detail: 'Pairs on-device TFLite vision diagnostics with OpenAI assistant workflows and cloud sync when online.',
      },
    ],
    specs: [
      {
        category: 'Edge NVR Core',
        value: 'Offline multi-cam YOLO person detection with face whitelisting, PTZ tracking, anti-evasion, and Telegram clip alerts.',
      },
      {
        category: 'Vision & Health',
        value: 'lelescan_ai runs on-device YOLO/TFLite fish disease diagnostics; PaceLab Pro computes track splits and race paces offline.',
      },
      {
        category: 'Productivity Apps',
        value: 'TRAPROLEET tracks athlete training streaks; Smart_absention pairs attendance logs with an OpenAI LLM assistant and PDF reports.',
      },
      {
        category: 'Verification',
        value: 'Watch You NVR passes 188/188 automated tests and a 10/10 red-team self-audit covering tamper and evasion vectors.',
      },
    ],
    snippet: {
      filename: 'lib/services/offline_report_service.dart',
      language: 'Dart',
      caption: 'Offline-first Flutter state cache with local PDF report export',
      code: `class OfflineReportService {
  final LocalStore _store;
  OfflineReportService(this._store);

  Future<File> exportSessionPdf(String sessionId) async {
    final record = await _store.getSession(sessionId);
    final doc = pw.Document()
      ..addPage(pw.Page(
        build: (_) => pw.Column(children: [
          pw.Text('Session: \${record.title}'),
          pw.Text('Metrics: \${record.summary}'),
        ]),
      ));
    final out = File('\${await _store.exportDir}/\$sessionId.pdf');
    return out.writeAsBytes(await doc.save());
  }
}`,
    },
    bullets: [
      'Watch You runs offline multi-cam YOLO person detection with face whitelisting, PTZ tracking, and Telegram alerts.',
      'Shipped lelescan_ai (YOLO fish disease diagnostics) and PaceLab Pro (track split and race pace calculator).',
      'Built TRAPROLEET (athlete streak calendar) and Smart_absention (attendance tracking with OpenAI LLM assistant).',
    ],
    stack: ['Flutter', 'Dart', 'Python', 'YOLOv8s/v9s', 'TFLite', 'OpenAI API', 'Supabase', 'Firestore'],
  },
];

export const timelineData = [
  {
    period: '2026 – Jan 2027',
    title: 'MBKM Software & Systems Intern',
    detail: 'Full-time industry delivery',
  },
  {
    period: '2025 – 2026',
    title: 'EKSAKTA Journal Co-Author',
    detail: 'YOLOv8s vs v9s, Holm–Bonferroni, T4 vs CPU',
  },
  {
    period: '2024 – 2028',
    title: 'Politeknik Manufaktur Bangka Belitung',
    detail: 'Informatics Engineering, Organizer',
  },
  {
    period: '2022 – Present',
    title: 'Independent Builder',
    detail: 'PHP/SQL LMS, ESP32 RaceBox, Plasma Thruster, MCP',
  },
];

export const stackCategories = [
  'All',
  'Languages',
  'Backend & Apps',
  'AI & Embedded',
  'Infra & Security',
];

export const stackItems = [
  // Languages
  { name: 'Python', category: 'Languages' },
  { name: 'Go', category: 'Languages' },
  { name: 'Dart', category: 'Languages' },
  { name: 'JavaScript', category: 'Languages' },
  { name: 'PHP', category: 'Languages' },
  { name: 'PostgreSQL/MySQL', category: 'Languages' },
  { name: 'C/C++', category: 'Languages' },

  // Backend & Apps
  { name: 'FastAPI', category: 'Backend & Apps' },
  { name: 'Flutter', category: 'Backend & Apps' },
  { name: 'React', category: 'Backend & Apps' },
  { name: 'Three.js', category: 'Backend & Apps' },
  { name: 'Redis', category: 'Backend & Apps' },
  { name: 'Supabase', category: 'Backend & Apps' },
  { name: 'Firestore', category: 'Backend & Apps' },

  // AI & Embedded
  { name: 'YOLO26s', category: 'AI & Embedded' },
  { name: 'YOLOv8s/v9s', category: 'AI & Embedded' },
  { name: 'ByteTrack', category: 'AI & Embedded' },
  { name: 'NCNN FP16', category: 'AI & Embedded' },
  { name: 'MCP', category: 'AI & Embedded' },
  { name: 'ESP32', category: 'AI & Embedded' },
  { name: 'Raspberry Pi', category: 'AI & Embedded' },
  { name: 'PlatformIO', category: 'AI & Embedded' },

  // Infra & Security
  { name: 'Docker', category: 'Infra & Security' },
  { name: 'Caddy HA', category: 'Infra & Security' },
  { name: 'Ubuntu VPS', category: 'Infra & Security' },
  { name: 'Cloudflare Tunnels', category: 'Infra & Security' },
  { name: 'Prometheus', category: 'Infra & Security' },
  { name: 'WAF/Anti-SSRF', category: 'Infra & Security' },
];
