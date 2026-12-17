import type { Metadata } from 'next';
import Link from 'next/link';
import Navigation from '@/components/sections/navigation';
import Footer from '@/components/sections/footer';
import { Contents } from './contents';
import { PurePursuitDemo } from './pure-pursuit';
import { M, Eq } from './math';
import 'katex/dist/katex.min.css';
import './roomrunner.css';

export const metadata: Metadata = {
  title: 'RoomRunner - LLM-planned fetch robot',
  description:
    'RoomRunner: an LLM-planned fetch robot on a low-cost mobile manipulator. LLM + PDDL task planning, EKF localization on wall ArUco markers, A* navigation and an ACT imitation-learned grasp.',
};

const A = '/projects/roomrunner';
const SLIDES = `${A}/files/RoomRunner_final_presentation.pptx`;
const VIDEO = 'https://www.youtube.com/watch?v=vjnHei0c3FM';
const R = String.raw;

export default function RoomRunnerPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col rr">
      <div className="rr-shell">
        {/* Left - portfolio navigation */}
        <div className="rr-nav">
          <Navigation />
        </div>

        {/* Centre - the project write-up */}
        <main className="rr-main" id="top">
          <Link href="/projects" className="back">← Back to Projects</Link>

          <header className="head">
            <p className="kicker">Foundations of Robotics · Final project · NYU Tandon</p>
            <h1>RoomRunner: an LLM-planned fetch robot on a low-cost mobile manipulator</h1>
            <p className="authors">Ahmad Sadiq · Aditya Mourya · Aditya Saravanagupta</p>
            <p className="meta">NYU Tandon School of Engineering · December 2026</p>
            <p className="links">
              / <a href={SLIDES}>Slides</a> &nbsp;/ <a href={VIDEO} target="_blank" rel="noopener noreferrer">Demo video</a>
            </p>
          </header>

          <div className="rr-toc-inline">
            <Contents />
          </div>

          <figure className="video">
            <div className="frame16x9">
              <iframe
                src="https://www.youtube-nocookie.com/embed/vjnHei0c3FM"
                title="RoomRunner final demo"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
            <figcaption>The full system on the real robot (2 min 03 s): typed request, LLM plan, EKF and A* drive, ACT pick, drop, return home.</figcaption>
          </figure>

          <section id="abstract">
            <h2>Abstract</h2>
            <p>RoomRunner takes a typed request such as “go to violet, pick it up and bring it home” and carries it out with a LeKiwi omni-wheel base and an SO-101 arm, about $500 of hardware with no LiDAR and no GPU. A large language model writes only the goal of the task in PDDL and a breadth-first planner finds the steps. An extended Kalman filter fuses wheel odometry with the range, bearing and facing of five wall ArUco markers, while an overhead phone camera builds the occupancy grid, locates the cubes and re-seeds the filter. A* plans each leg on that grid and a pure-pursuit path follower drives it. At the cube, an Action Chunking Transformer trained on 279 teleoperated demonstrations picks it up. We evaluate each part in a MuJoCo model of the room and on the real robot. Planning succeeded on 60 of 60 requests, the EKF reaches 4.0 cm in simulation and 10.9 cm on the robot, the robot stays within a few centimetres of its A* paths, and the learned grasp is the weakest link at 4 picks in 15 tries.</p>
          </section>

          <section id="intro">
            <h2><span className="n">1</span>Introduction</h2>
            <p>A helper robot in a home or a lab should act on goals given in plain language. The person states what they want; the robot has to work out the steps, know where it is, avoid furniture and grasp a small object. We build this on deliberately cheap hardware: the wheels slip, the front camera sits 4 cm above the floor, and the arm’s calibration and kinematic errors are about the size of the 3 cm cube it has to pick.</p>
            <table className="booktabs">
              <thead><tr><th>Inputs</th><th>Estimated</th><th>Outputs</th></tr></thead>
              <tbody><tr>
                <td>typed request<br />front, wrist, overhead cameras<br />wheel odometry, arm joints</td>
                <td>pose <M>{R`\hat{x}=[x,y,\theta]^T`}</M>, covariance <M>P</M><br />occupancy grid, cube poses<br />plan of go_to / pick / place</td>
                <td>base command <M>{R`[v_x,v_y,\omega]`}</M><br />arm joint targets<br />mission done or failed</td>
              </tr></tbody>
            </table>
            <p>The work makes four pieces fit together on one robot:</p>
            <ol className="tight">
              <li>task planning in which the LLM states only the goal and a search finds the steps (LLM+P [2]);</li>
              <li>a 2-D EKF on known wall markers, re-seeded from an overhead camera;</li>
              <li>an occupancy grid fused from the overhead and front cameras, with A* and a pure-pursuit path follower;</li>
              <li>an imitation-learned grasp (ACT [1]) in place of inverse kinematics.</li>
            </ol>
          </section>

          <section id="setup">
            <h2><span className="n">2</span>Setup and data</h2>
            <p>Everything is expressed in one map frame on the floor below wall marker M2 (Fig. 1). Five wall markers give the robot absolute position. Four taped floor tags (30–33) map the overhead camera’s pixels into the same frame, which makes the overhead camera our position reference on the real robot.</p>
            <figure className="two-up">
              <img src={`${A}/img/frames.png`} width={775} height={794} alt="Map frame on the floor below wall marker M2, with wall markers M1, M2, M4 and M7, floor tags 30 to 33, home under tag 32, the overhead camera's field of view, and the robot base and camera frames." />
              <svg viewBox="0 0 1600 1200" role="img" aria-labelledby="phone-photo-title" style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 2 }}>
                <title id="phone-photo-title">Ceiling-mounted Redmi Note 11 SE with an arrow pointing to its rear camera</title>
                <image href={`${A}/img/overhead-phone-mount.jpg`} width="1600" height="1200" />
                <path d="M790 657 H650 L407 405" fill="none" stroke="#111" strokeWidth="16" strokeLinejoin="round" />
                <path d="M790 657 H650 L407 405 M412 439 L407 405 L442 412" fill="none" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
                <rect x="775" y="602" width="525" height="110" rx="6" fill="#57068C" />
                <text x="1037" y="676" textAnchor="middle" fontFamily="Helvetica Neue, Helvetica, Arial, sans-serif" fontSize="57" fontWeight="500" fill="#fff">Overhead camera</text>
              </svg>
              <figcaption><b>Figure 1.</b> Left: map frame, wall markers (violet), floor tags 30–33, home, and the robot’s base and camera frames. Right: the ceiling-mounted Redmi Note 11 SE, which streamed the arena through the IP Webcam app.</figcaption>
            </figure>
            <table className="booktabs">
              <thead><tr><th>Data</th><th>Source and use</th></tr></thead>
              <tbody>
                <tr><td>Demonstrations</td><td>279 teleoperated picks with a leader arm through LeRobot [8]: front and wrist video and six joint angles at 30 fps, 143,431 frames, about even across the three cube colours. Trains ACT.</td></tr>
                <tr><td>Robot logs</td><td>A ROS bag of every real run: odometry, marker detections, EKF pose, A* paths and mission steps.</td></tr>
                <tr><td>Reference</td><td>The overhead phone 2.41 m above the floor; scores the EKF on the real robot.</td></tr>
                <tr><td>Simulation</td><td>A MuJoCo model of the robot and room with the true pose.</td></tr>
                <tr><td>Calibration</td><td>Camera intrinsics by Zhang’s method [5] as in Assignment 4; wall ArUco markers [4] tape-measured into the map.</td></tr>
              </tbody>
            </table>
          </section>

          <section id="system">
            <h2><span className="n">3</span>System</h2>
            <figure>
              <img src={`${A}/img/block_diagram.png`} width={2048} height={861} alt="Block diagram. Typed request to the LLM, then the BFS planner and mission state machine. Overhead phone to the overhead node (grid, cubes, robot) and the A* planner. Front camera to the ArUco detector and wheel encoders to odometry, both into the EKF. The pure-pursuit follower drives the omniwheel base; the ACT policy drives the SO-101 arm." />
              <figcaption><b>Figure 2.</b> System block diagram. Lavender: sensor signals; violet: estimated state; grey: actuators; [n]: references.</figcaption>
            </figure>
            <p>The request goes to the LLM, which writes a goal; a BFS planner and the mission state machine turn it into go_to, pick and place steps. The overhead phone provides the occupancy grid, the cube poses and a re-seed for the EKF. Marker measurements <M>z</M> and odometry <M>u</M> feed the EKF, which estimates <M>{R`\hat{x}`}</M>. A* plans on the grid, the pure-pursuit follower drives the base, and at the cube the ACT policy drives the arm. All of it runs as ROS 2 Jazzy nodes on a four-core mini PC. Table 1 places each part against the approach from class.</p>
            <table className="booktabs">
              <caption><b>Table 1.</b> Class approach and what RoomRunner uses.</caption>
              <thead><tr><th>Part</th><th>Class approach</th><th>RoomRunner</th></tr></thead>
              <tbody>
                <tr><td>Localization</td><td>1-D Kalman filter; particle filter on ArUco and odometry (A04)</td><td>2-D EKF on range, bearing and facing [3], overhead re-seed</td></tr>
                <tr><td>Mapping</td><td>occupancy grid from a range sensor</td><td>overhead homography grid fused with front-camera floor rays [7]</td></tr>
                <tr><td>Path planning</td><td>A* on an inflated grid [6]</td><td>A* with a clearance cost; unknown cells at extra cost</td></tr>
                <tr><td>Task planning</td><td>none</td><td>LLM writes a PDDL goal, BFS finds the steps [2]</td></tr>
                <tr><td>Grasping</td><td>scripted IK on an estimated pose (A03)</td><td>ACT imitation policy [1], [8], no IK</td></tr>
              </tbody>
            </table>
          </section>

          <section id="planning">
            <h2><span className="n">4</span>Task planning</h2>
            <p>The prompt contains the typed request and the scene seen by the overhead camera: the cubes, the named places and whether the gripper already holds something. Following LLM+P [2], the LLM does not write the steps. It writes only the goal, the end state, in PDDL. A breadth-first search then finds the fewest go_to, pick and place steps that make the goal true, and a validator checks every name and that each step is legal; errors go back to the LLM, at most three times. The mission state machine runs the plan one step at a time.</p>
            <pre className="code"><span className="c">; request</span>{'  "go to violet, pick it up and bring it home"\n'}<span className="c">; scene</span>{'    violet_cuboid, red_cuboid (blocks) · home (place) · gripper empty\n\n'}<span className="c">; LLM output: the goal only</span>{'\n(:goal (and (holding violet_cuboid) (robot-at home)))\n\n'}<span className="c">; BFS plan</span>{'\ngo_to(violet_cuboid) → pick(violet_cuboid) → go_to(home)'}</pre>
            <p>The LLM is good at what a sentence means and a search is never wrong about step order. Because the planner tracks the held cube, requests that end in a drop (“go to red and drop it”) plan the same way. A plan counts as a success only if it is valid and reaches the request’s goal state:</p>
            <Eq n={1} tex={R`\mathrm{SR} = N_{\text{valid and correct}} \,/\, N`} />
            <figure className="mid">
              <img src={`${A}/img/e2_planning.png`} width={1210} height={594} alt="Bar chart: rule-based parser 14 of 20 (70 percent), LLM writes the steps 53 of 60 (88 percent), LLM plus PDDL planner 60 of 60 (100 percent)." />
              <figcaption><b>Figure 3.</b> Requests turned into valid, correct plans: 20 requests × 3 runs, LLM at temperature 0. LLM + PDDL 60/60, LLM writing the steps 53/60, rule-based parser 14/20. Live planning takes 8–16 s.</figcaption>
            </figure>
          </section>

          <section id="navigation">
            <h2><span className="n">5</span>Navigation</h2>
            <p>The overhead and front cameras build a 5 cm occupancy grid [7] (Appendix A), with obstacles inflated so the robot keeps clear of furniture. A* [6] expands 8-connected cells in order of</p>
            <Eq n={2} tex="f(n) = g(n) + h(n)" />
            <p>where <M>g</M> is the path cost so far and <M>h</M> the straight-line distance to the goal. The first leg ends 25 cm from the cube, within the arm’s reach; the second returns home. A pure-pursuit follower drives each path, and at the cube one turn and a short creep centre it for the grasp.</p>
            <figure>
              <div className="row3">
                <img src={`${A}/img/astar_red.gif`} width={554} height={572} alt="A* search animation from the start to the red cube and back home." />
                <img src={`${A}/img/astar_yellow.gif`} width={554} height={572} alt="A* search animation from the start to the yellow cube and back home." />
                <img src={`${A}/img/astar_violet.gif`} width={554} height={572} alt="A* search animation from the start to the violet cube and back home." />
              </div>
              <figcaption><b>Figure 4.</b> A* on the real room’s grid, to the red, yellow and violet cube and back home. Lavender: expanded cells; orange: frontier.</figcaption>
            </figure>
            <figure>
              <img src={`${A}/img/path_sim_vs_real.png`} width={1446} height={706} alt="Two maps. Left, simulation violet to tray: the driven path follows the dashed A* path closely. Right, real robot violet to home: the driven path, from the EKF pose, follows the A* path closely." />
              <figcaption><b>Figure 5.</b> Planned (dashed) and driven paths. Left: simulation, true pose. Right: real robot, EKF pose.</figcaption>
            </figure>
            <figure className="mid">
              <img src={`${A}/img/tracking_legs.png`} width={1229} height={876} alt="Top: distance from the planned path against distance along each A* leg for five real runs, mostly under 6 centimetres, mean 2.2 centimetres. Bottom: the follower's speed holds at 15 centimetres per second while the turn rate follows the path's curves." />
              <figcaption><b>Figure 6.</b> Top: distance from the planned path along every A* leg of five recorded real runs; mean 2.2 cm, below 7 cm throughout. Bottom: follower commands while driving, a 15 cm/s cruise with turns that follow the path’s curves.</figcaption>
            </figure>

            <h3>Controller comparison in MuJoCo</h3>
            <p>The three controllers followed the same two reference routes. Pure pursuit steered toward a point ahead on the path. Stanley combined heading and lateral error to choose a turn rate. The omnidirectional trajectory controller could also slide sideways to correct lateral error. The controllers steered using the particle-filter estimate from Assignment 4, not the EKF used on the robot. We scored the driven paths against simulator ground truth.</p>
            <figure>
              <img src={`${A}/img/tracking_sim_u_lane.png`} loading="lazy" alt="Reference and driven U-lane paths and signed tracking errors for all three simulated controllers" />
              <figcaption><b>Figure 7.</b> U-shaped lane, 4.2 m. All three controllers tracked the bend with similar RMS errors.</figcaption>
            </figure>
            <figure>
              <img src={`${A}/img/tracking_sim_figure_eight.png`} loading="lazy" alt="Figure-eight paths and signed tracking errors for all three simulated controllers" />
              <figcaption><b>Figure 8.</b> Figure eight, 3.0 m. Stanley showed the largest excursions in the tight turns.</figcaption>
            </figure>
            <table className="booktabs">
              <caption><b>Table 2.</b> Cross-track error in centimetres, measured against simulator ground truth.</caption>
              <thead><tr><th>Controller</th><th>U‑lane RMS</th><th>U‑lane maximum</th><th>Figure‑eight RMS</th><th>Figure‑eight maximum</th></tr></thead>
              <tbody>
                <tr><td>Pure pursuit</td><td>3.0</td><td>7.8</td><td>4.4</td><td>8.7</td></tr>
                <tr><td>Stanley</td><td>3.2</td><td>8.2</td><td>7.5</td><td>16.5</td></tr>
                <tr><td>Omnidirectional trajectory controller</td><td>3.1</td><td>7.9</td><td>4.4</td><td>9.7</td></tr>
              </tbody>
            </table>
            <p>Pure pursuit achieved the lowest maximum error on both MuJoCo routes. On the figure eight it matched the omnidirectional controller on RMS error and kept its maximum error 1.0 cm lower. We therefore chose pure pursuit and used it on the real robot.</p>

            <h3>How pure pursuit steers</h3>
            <p>At each update, the controller finds the nearest reference sample and selects a target 30 cm farther along the path. Its turn command is <M>{R`\omega = 2v\sin\alpha / d`}</M>, limited to 1 rad/s. Here <M>{R`\alpha`}</M> is the angle from the current heading to the target, and <M>d</M> is the straight-line distance from the base to that target.</p>
            <PurePursuitDemo />

            <h3>Pure pursuit on the real robot</h3>
            <p>On the robot, pure pursuit follows each A* path, steering by the EKF pose. As in simulation, it runs at <b>20 Hz</b>, one control update every <b>50 ms</b>, with a 0.15 m/s speed limit. In simulation, the three trackers share a 0.08 m/s² lateral-acceleration limit for curve speed selection, and Stanley and omnidirectional tracking use heading gain 1.5 and cross-track gain 2.0.</p>
            <figure>
              <img src={`${A}/img/pure_pursuit_sim_vs_real.png`} loading="lazy" width={1650} height={1504} alt="Top: pure pursuit on the simulated U-lane, the true path and the robot's estimate against the reference, with cross-track error over time, RMS 3.0 centimetres. Bottom: the real robot following an A* path home on the fused map, with distance from the path over time, mean 1.8 centimetres." />
              <figcaption><b>Figure 10.</b> Pure pursuit in simulation and on the real robot. Top: MuJoCo U-lane, scored against ground truth; RMS 3.0 cm, maximum 7.8 cm. Bottom: real robot driving an A* path home, EKF pose against the path; mean 1.8 cm, maximum 2.1 cm. The flat stretch at the start is the robot waiting before it moves.</figcaption>
            </figure>
            <table className="booktabs">
              <caption><b>Table 3.</b> Pure pursuit in simulation and on the real robot: cross-track error in centimetres.</caption>
              <thead><tr><th>Run</th><th>Path</th><th>Measured against</th><th>Typical</th><th>Maximum</th></tr></thead>
              <tbody>
                <tr><td>Simulation</td><td>U-lane, 4.2 m</td><td>ground truth</td><td>3.0 RMS</td><td>7.8</td></tr>
                <tr><td>Simulation</td><td>Figure eight, 3.0 m</td><td>ground truth</td><td>4.4 RMS</td><td>8.7</td></tr>
                <tr><td>Real robot</td><td>A* path home</td><td>EKF estimate</td><td>1.8 mean</td><td>2.1</td></tr>
                <tr><td>Real robot</td><td>Every A* leg, five missions (Figure 6)</td><td>EKF estimate</td><td>2.2 mean</td><td>under 7</td></tr>
              </tbody>
            </table>
            <p>On the robot, the path error stays at about 2 cm, below the 3.0–4.4 cm of the simulated routes. The two are not measured the same way. The real A* legs are mostly straight, while the simulated routes bend tightly. The real error is also taken against the robot’s own EKF estimate rather than ground truth, so it leaves out the localization error of about 11 cm on the robot (Section 6).</p>
            <p><a href="https://github.com/ahmadssadiq/ROB-6003-Team1/blob/deploy/real-robot/docs/starter.md" target="_blank" rel="noopener noreferrer">Simulation results</a></p>
          </section>

          <section id="localization">
            <h2><span className="n">6</span>Localization</h2>
            <p>The robot can start anywhere and its wheels slip, so odometry alone drifts. The EKF [3] predicts with odometry and corrects with each wall marker [4] in view, measuring its range <M>r</M>, bearing <M>{R`\beta`}</M> and facing <M>{R`\phi`}</M>:</p>
            <Eq n={3} tex={R`\hat{x} = \hat{x}^- + K\big(z - h(\hat{x}^-)\big), \qquad z = [\,r,\ \beta,\ \phi\,]^T`} />
            <p>When the overhead camera disagrees with the estimate by more than 12 cm, it re-seeds the filter. This extends the 1-D Kalman filter from class and our Assignment 4 particle filter. We report position RMSE against the simulator’s truth and, on the real robot, against the overhead camera:</p>
            <Eq n={4} tex={R`\mathrm{RMSE} = \sqrt{\tfrac{1}{N}\textstyle\sum_{i}\lVert \hat{p}_i - p_i \rVert^2}`} />
            <figure>
              <img src={`${A}/img/sim_real_localization.png`} width={1760} height={616} alt="Left: simulated position error over time for odometry (RMSE 1.8 cm), particle filter (4.6 cm) and EKF (4.0 cm). Right: real EKF error against the overhead camera, RMSE 10.9 cm for a three-mission run and 6.9 cm for the drop mission." />
              <figcaption><b>Figure 11.</b> Left: simulation; EKF 4.0 cm against 4.6 cm for the particle filter. Odometry scores 1.8 cm only because simulated wheels do not slip. Right: real robot against the overhead camera, 10.9 cm over 46 sightings.</figcaption>
            </figure>
            <p>In simulation the EKF is slightly more accurate than the particle filter at a fraction of the cost. On the robot the error grows to about 11 cm, and most of it comes from one source: marker M4 reads its distance 7.8 % short on every sighting. That is an error in the marker map or the printed marker, not in the filter, and the overhead re-seed bounds it.</p>
          </section>

          <section id="grasping">
            <h2><span className="n">7</span>Grasping with imitation learning</h2>
            <p>With a 3 cm cube and arm errors of about the same size, the scripted IK grasp from Assignment 3 missed. We use ACT [1], trained in LeRobot [8]: ResNet-18 features from the front image <M>{R`I_f`}</M> and the wrist image <M>{R`I_w`}</M>, together with the joint angles <M>{R`q_t \in \mathbb{R}^6`}</M>, go into a CVAE transformer that predicts the next 100 joint targets <M>{R`\hat{a}_{t:t+99}`}</M>. The arm executes the chunk, then the policy predicts again. There is no inverse kinematics on an estimated cube pose, and predicting a chunk rather than one action keeps the motion smooth. Training minimizes an L1 action loss with a KL term; on the robot we count picks per try:</p>
            <Eq n={5} tex={R`\mathcal{L} = \lVert \hat{a} - a \rVert_1 + \beta\,\mathrm{KL}, \qquad \mathrm{SR} = N_{\text{picks}} / N_{\text{tries}}`} />
            <figure className="two-up">
              <img src={`${A}/img/il_dataset.png`} width={704} height={726} alt="Bar chart: 95 violet, 94 red and 90 yellow demonstrations, about 27 minutes each." />
              <img src={`${A}/img/training_data.jpg`} width={1440} height={1080} alt="Grid of training frames from the front and wrist cameras showing red, violet and yellow cubes." />
              <figcaption><b>Figure 12.</b> Left: 279 demonstrations, about even across the cube colours. Right: training frames; front camera, wrist camera at the start, wrist camera at the grasp.</figcaption>
            </figure>
            <figure>
              <img src={`${A}/img/il_training_loss.png`} width={1750} height={978} alt="Training curves: total ACT loss falls from about 0.17 to 0.105 and normalized action error from 0.10 to 0.054 between 147 and 235 thousand updates." />
              <figcaption><b>Figure 13.</b> Training converges: the normalized action error falls from 0.10 to 0.054 by 235k updates (effective batch 8).</figcaption>
            </figure>
            <figure>
              <img src={`${A}/img/il_offline.png`} width={1430} height={814} alt="Predicted and recorded shoulder lift, elbow flex and gripper follow each other closely; per-joint error of the 200k and 235k checkpoints." />
              <figcaption><b>Figure 14.</b> Offline check on recorded demonstrations. Top: predicted and recorded joints. Bottom: per-joint error of the 200k and the deployed 235k checkpoint.</figcaption>
            </figure>
            <figure className="mid small">
              <img src={`${A}/img/il_real_success.png`} width={704} height={682} alt="Bar chart of picks per ACT try on the real robot: 1 of 42 as first deployed, 1 of 13, 2 of 21, and 4 of 15 with the room as in training." />
              <figcaption><b>Figure 15.</b> Picks per try on the real robot: 1/42 at first, 4/15 once the policy ran at its trained length and pace in the room as it was during training.</figcaption>
            </figure>
            <p>Offline, the policy reproduces the demonstrations closely. On the robot three things hold it back. Each 100-step prediction takes about 1.4 s on the CPU. The policy was trained with the door closed and picks less often when the scene differs. And the base has to stop where the demonstrations started, which is why the robot turns and creeps toward the cube before the grasp.</p>
          </section>

          <section id="missions">
            <h2><span className="n">8</span>Full missions</h2>
            <table className="booktabs">
              <caption><b>Table 4.</b> End-to-end missions.</caption>
              <thead><tr><th>Where</th><th>Typed request</th><th>Result</th></tr></thead>
              <tbody>
                <tr><td>Simulation</td><td>7 requests: go to / bring a cube to the tray / go home</td><td>7/7 done, 2–104 s</td></tr>
                <tr><td>Real robot</td><td>“Go to the violet cuboid, pick it up and come back home.”</td><td>done, 102 s</td></tr>
                <tr><td>Real robot</td><td>“Go to yellow, and pick up yellow and go to red.”</td><td>done, 152 s</td></tr>
                <tr><td>Real robot</td><td>“Go to violet, pick it up, go to red and drop it, then go home.”</td><td>pick and drop done; stopped on the way home (battery)</td></tr>
              </tbody>
            </table>
            <figure className="two-up">
              <img src={`${A}/img/sim_mission_frame.jpg`} width={1280} height={480} alt="Simulator view: the robot near a box in the MuJoCo room, and a top view comparing the true path with the wall-marker estimate." />
              <img src={`${A}/img/live_view_pick.png`} width={1020} height={674} alt="Live view of the real robot: occupancy map with the A* path and pose, plus front and wrist camera images at the pick." />
              <figcaption><b>Figure 16.</b> Left: simulation, true path (green) and estimate (blue). Right: real robot at the pick, live map with A* path and pose, front and wrist cameras.</figcaption>
            </figure>
            <figure>
              <video controls preload="metadata" muted playsInline poster={`${A}/img/live_view_pick.png`}>
                <source src={`${A}/video/real_drop_mission_liveview_6x.mp4`} type="video/mp4" />
              </video>
              <figcaption><b>Video 1.</b> Real robot, drop mission, 6× speed.</figcaption>
            </figure>
            <figure className="two-up vids">
              <video controls preload="metadata" muted playsInline>
                <source src={`${A}/video/real_violet_home_map_2x.mp4`} type="video/mp4" />
              </video>
              <video controls preload="metadata" muted playsInline poster={`${A}/img/sim_mission_frame.jpg`}>
                <source src={`${A}/video/sim_llm_mission_2x.mp4`} type="video/mp4" />
              </video>
              <figcaption><b>Video 2.</b> Left: real robot, violet → home, replayed from its ROS bag, 2×. Right: simulation, LLM-planned “red cube to the tray, then home”, 2×.</figcaption>
            </figure>
          </section>

          <section id="conclusion">
            <h2><span className="n">9</span>Conclusion</h2>
            <p><b>The LLM should state the goal, not the steps.</b> LLM + PDDL planned 60 of 60 requests, against 53 of 60 when the LLM wrote the steps and 14 of 20 for a rule-based parser.</p>
            <p><b>Localization loses accuracy on the real robot, mostly through the map.</b> The EKF reaches 4.0 cm in simulation and 10.9 cm on the robot, largely because marker M4 reads 7.8 % short; the overhead camera re-seeds it.</p>
            <p><b>A* on one shared grid reaches every cube.</b> The grid fused from both cameras gets the robot to 25 cm from any cube and back home, within a few centimetres of the plan.</p>
            <p><b>The learned grasp is the bottleneck.</b> Running ACT as it was trained took it from 1/42 to 4/15 picks. More demonstrations and a GPU are the next step.</p>
          </section>

          <section id="references">
            <h2>References</h2>
            <ol className="refs">
              <li>T. Z. Zhao, V. Kumar, S. Levine, and C. Finn, “Learning fine-grained bimanual manipulation with low-cost hardware,” in <i>Proc. Robotics: Science and Systems (RSS)</i>, 2023.</li>
              <li>B. Liu <i>et al.</i>, “LLM+P: Empowering large language models with optimal planning proficiency,” arXiv:2304.11477, 2023.</li>
              <li>S. Thrun, W. Burgard, and D. Fox, <i>Probabilistic Robotics</i>. Cambridge, MA, USA: MIT Press, 2005.</li>
              <li>S. Garrido-Jurado, R. Muñoz-Salinas, F. J. Madrid-Cuevas, and M. J. Marín-Jiménez, “Automatic generation and detection of highly reliable fiducial markers under occlusion,” <i>Pattern Recognit.</i>, vol. 47, no. 6, pp. 2280–2292, 2014.</li>
              <li>Z. Zhang, “A flexible new technique for camera calibration,” <i>IEEE Trans. Pattern Anal. Mach. Intell.</i>, vol. 22, no. 11, pp. 1330–1334, 2000.</li>
              <li>P. E. Hart, N. J. Nilsson, and B. Raphael, “A formal basis for the heuristic determination of minimum cost paths,” <i>IEEE Trans. Syst. Sci. Cybern.</i>, vol. 4, no. 2, pp. 100–107, 1968.</li>
              <li>A. Elfes, “Using occupancy grids for mobile robot perception and navigation,” <i>Computer</i>, vol. 22, no. 6, pp. 46–57, 1989.</li>
              <li>R. Cadene <i>et al.</i>, “LeRobot: State-of-the-art machine learning for real-world robotics in PyTorch,” GitHub repository, 2024.</li>
            </ol>
          </section>

          <section id="appendix">
            <h2>Appendix A · Mapping and pose, step by step</h2>
            <figure>
              <div className="row3">
                <img src={`${A}/img/overhead-floor-tags.png`} loading="lazy" width={1600} height={900} alt="Floor, fixed room boundaries and four ArUco anchors" />
                <img src={`${A}/img/overhead_room.jpg`} loading="lazy" width={1600} height={900} alt="Original overhead camera capture with cubes, robot, cables and calibration board" />
                <img src={`${A}/img/overhead-floor-difference.png`} loading="lazy" width={1600} height={900} alt="Thresholded difference between the occupied photograph and its floor reference with the room boundaries preserved" />
              </div>
              <figcaption><b>Figure A1.</b> Real overhead frames. Left: the empty floor, with four ArUco tags marking floor coordinates. Middle: the same view with the robot and objects on the floor. Right: the difference mask; white pixels are changes that passed the filter.</figcaption>
            </figure>
            <figure>
              <img src={`${A}/img/explain_overhead_map.png`} loading="lazy" width={1600} height={947} alt="Six steps: calibrate the empty floor, capture the scene, subtract, keep large bright changes, sample the mask at cell centres, clear the robot from the grid." />
              <figcaption><b>Figure A2.</b> Illustrative empty-floor and occupied frames processed with the obstacle filter. The white regions in the mask are changes that survive the brightness and size thresholds.</figcaption>
            </figure>
            <figure>
              <img src={`${A}/img/explain_front_map.png`} loading="lazy" width={1600} height={999} alt="Six steps: look at the floor, find the first sustained edge, project the contact onto the floor, accumulate onboard observations, align with the overhead layer, fuse the two grids." />
              <figcaption><b>Figure A3.</b> How the front camera extends the overhead map.</figcaption>
            </figure>
            <figure>
              <img src={`${A}/img/explain_ekf.png`} loading="lazy" width={1600} height={900} alt="Six steps of the EKF and the drive: fuse motion and wall markers, correct backward, correct forward, steer toward a lookahead point, drive to the approach point, turn and creep toward the cube." />
              <figcaption><b>Figure A4.</b> How RoomRunner estimates its pose and uses it to drive.</figcaption>
            </figure>
          </section>

          <section id="team">
            <h2>Team</h2>
            <p>Ahmad Sadiq: LLM task parser and validator, LLM+P, A*, mission state machine, and the alignment that brings the robot to its goals. Aditya Mourya: overhead camera, occupancy grid, EKF localization, and path following. Aditya Saravanagupta: SO-101 manipulation, demonstrations, ACT training and deployment, map fusion.</p>
          </section>

          <footer className="foot">RoomRunner · Foundations of Robotics · NYU Tandon · 2026</footer>
        </main>

        {/* Right - contents, as on the original project site (wide screens only) */}
        <aside className="rr-toc-col">
          <Contents withName />
        </aside>
      </div>

      <Footer />
    </div>
  );
}
