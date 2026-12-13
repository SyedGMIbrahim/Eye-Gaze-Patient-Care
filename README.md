# Eye Gaze Patient Care

This repository brings together the eye-gaze, adaptive-learning, and emergency-alert work from the contributing teams. It is a **monorepo**: the original components and frameworks are preserved as separate runnable applications and research modules. They are collected here, but are not yet wired together into one shared runtime or database.

## Components

| Component | Location | Purpose |
|---|---|---|
| Adaptive learning | [`components/adaptive-learning/`](components/adaptive-learning/) | FastAPI backend, gaze pad, caregiver dashboard, B1 ingestion service, adaptive prediction, and B1 emergency detector |
| Integrated gaze communication system | [`components/gaze-communication/integrated-eye-gaze-system/`](components/gaze-communication/integrated-eye-gaze-system/) | Webcam/Tobii input, eye detection, calibration, dwell selection, speech, emergency blink pattern, session evaluation |
| Face and eye detection | [`components/gaze-communication/face-eye-detection/`](components/gaze-communication/face-eye-detection/) | Standalone MediaPipe/Haar feature extraction module |
| Calibration and evaluation | [`components/gaze-communication/calibration-evaluation/`](components/gaze-communication/calibration-evaluation/) | Webcam calibration, gaze mapping, and evaluation scripts |
| Calibration screen | [`components/gaze-communication/calibration-screen/`](components/gaze-communication/calibration-screen/) | Standalone user-profile calibration prototype |
| Dwell and button selection | [`components/gaze-communication/dwell-button-selection/`](components/gaze-communication/dwell-button-selection/) | Dwell detector, GUI, and experiment protocol |
| Emergency dashboard | [`components/emergency-django/`](components/emergency-django/) | Django patient/event dashboard and email-alert prototype |

The calibration, dwell-selection, and calibration-screen folders appeared in both `completed_tasks-main` and `tobi-main`; identical copies are kept once. The integrated gaze system and the separate face-detection module are both retained because they are distinct implementations.

## Run the main applications

### Adaptive-learning application

Start the backend from its own directory:

```bash
cd components/adaptive-learning/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m model.simulate
python -m model.train
python seed.py --load-sim
uvicorn app.main:app --reload --port 8000
```

In separate terminals, start the browser apps and optional B1 service:

```bash
cd components/adaptive-learning/gaze-pad && npm install && npm run dev
cd components/adaptive-learning/caregiver-dashboard && npm install && npm run dev
cd components/adaptive-learning/b1-server && npm install && npm start
```

See [`README_ADAPTIVE.md`](components/adaptive-learning/README_ADAPTIVE.md) for the API, simulator, and configuration details.

The separate synthetic B1 classifier can be exercised without a camera or remote service:

```bash
cd components/adaptive-learning/b1-emergency-detection
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python b1_emergency_detection.py demo
```

For connected mode, set `CAMERA_URL` and `B2_URL` explicitly. The camera URL defaults to the local B1 service, and `B2_URL` is unset, so the detector does not post to an external service by default.

### Integrated webcam gaze-communication app

```bash
cd components/gaze-communication/integrated-eye-gaze-system
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python run.py --source mouse
```

Use `python run.py` for webcam mode. The per-component README documents Tobii, calibration, experiments, and evaluation.

### Emergency Django dashboard

```bash
cd components/emergency-django
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8010
```

Email uses Django's console backend by default. To enable SMTP, set `EMAIL_BACKEND`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, and `DEFAULT_FROM_EMAIL` in the environment. Set `EMERGENCY_ALERT_RECIPIENTS` to a comma-separated list of recipients. Set `DJANGO_SECRET_KEY` and `DJANGO_ALLOWED_HOSTS` before deployment; never put real credentials in source control.

The Django service uses port `8010` here to avoid the adaptive FastAPI backend's port `8000`. The B1 detector can post its prediction contract to `http://127.0.0.1:8010/Eye_Gaze_App/AI_API/` by setting `B2_URL` to that URL. Its default camera input remains the B1 server at `http://localhost:8100/latest`.

```bash
cd components/adaptive-learning/b1-emergency-detection
B2_URL=http://127.0.0.1:8010/Eye_Gaze_App/AI_API/ python b1_emergency_detection.py
```

## Data and safety

Local databases, participant gaze/calibration logs, generated datasets, and session profiles were not copied. They can contain personal or biometric information; the applications create new local data as needed. Generated data, database files, virtual environments, and environment files are ignored by Git.

These are research prototypes, not clinically validated systems or emergency-response services. Review the component-specific limitations and obtain appropriate clinical, privacy, and security review before using with real patients or connecting real alert recipients.
