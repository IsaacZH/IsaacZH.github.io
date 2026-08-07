/**
 * CV data for the personal resume page.
 *
 * Edit this file to keep the CV page in sync with your resume.
 * Mirrors the content of the LaTeX source (body.tex).
 */

export interface CVContact {
  name: string;
  phone: string;
  email: string;
  github: string;
}

export interface CVEducation {
  school: string;
  degree: string;
  location: string;
  start: string;
  end: string;
}

export interface CVLink {
  label: string;
  url: string;
}

export interface CVExperienceBlock {
  /** Section label, e.g. "Project Overview" / "Key Contributions" */
  label: string;
  /** Bullet items under this label */
  items: string[];
  /** Optional linked list (e.g. repository links) */
  links?: CVLink[];
}

export interface CVExperience {
  /** Entry title, e.g. "RoboMaster Robotics Competition" */
  title: string;
  /** Org / role line shown next to the title, e.g. "RobotPilots Team, Shenzhen University" */
  org: string;
  start: string;
  end: string;
  blocks: CVExperienceBlock[];
}

export interface CVHonor {
  title: string;
  year: string;
}

export interface CVSkillGroup {
  category: string;
  items: string;
}

export interface CVExtraItem {
  label: string;
  value: string;
  link?: string;
}

export const cvContact: CVContact = {
  name: "Jiahui Zhou",
  phone: "+86 18928555033",
  email: "zhou.isaac@u.nus.edu",
  github: "https://github.com/IsaacZH",
};

export const cvEducation: CVEducation[] = [
  {
    school: "Shenzhen University",
    degree: "B.Eng. in Automation",
    location: "Shenzhen, China",
    start: "09/2022",
    end: "06/2026",
  },
  {
    school: "National University of Singapore",
    degree: "M.E. in Mechanical Engineering",
    location: "Singapore",
    start: "08/2026",
    end: "06/2027",
  },
];

export const cvProjects: CVExperience[] = [
  {
    title: "RoboMaster Robotics Competition",
    org: "RobotPilots Team, Shenzhen University",
    start: "09/2022",
    end: "08/2025",
    blocks: [
      {
        label: "Project Overview",
        items: [
          "Participated in the design and development of RoboMaster competition robots, focusing on mechanical structure design, embedded systems development, power modeling, and robotic system integration.",
        ],
      },
      {
        label: "Key Contributions",
        items: [
          "Designed the chassis, gimbal, ammunition feeding, and launching mechanisms of the Hero robot using SOLIDWORKS, followed by prototype manufacturing, assembly, and validation testing.",
          "Developed embedded control software based on STM32 and FreeRTOS, supporting chassis motion control, gimbal stabilization, actuator coordination, and human–machine interaction.",
          "Built a power consumption model for the robot chassis and performed regression analysis in MATLAB to optimize power allocation and control performance.",
          "Developed a Python-based upper-computer tool for dart-launching system parameter tuning, improving debugging and calibration efficiency.",
          "Participated in the development and debugging of wireless charging and supercapacitor energy management systems to improve subsystem stability and integration.",
          "Gained hands-on experience in robotic system design, experimental testing, troubleshooting, and cross-functional teamwork through competition projects.",
        ],
      },
    ],
  },
  {
    title: "Remote Control System for Quadruped Robot (Final Year Project)",
    org: "",
    start: "10/2025",
    end: "04/2026",
    blocks: [
      {
        label: "Project Repository",
        items: [],
        links: [
          { label: "himloco_lab", url: "https://github.com/IsaacZH/himloco_lab" },
          { label: "unitree_deploy", url: "https://github.com/IsaacZH/unitree_deploy" },
        ],
      },
      {
        label: "Project Overview",
        items: [
          "Designed and implemented a remote operation system for the Unitree Go2 quadruped robot, integrating reinforcement learning locomotion control, mapless autonomous navigation, and remote visualization for human–robot collaboration in complex environments.",
        ],
      },
      {
        label: "Key Contributions",
        items: [
          "Built a reinforcement learning training pipeline using Isaac Lab and trained locomotion policies with the HIMLoco framework under 4096 parallel simulation environments, achieving zero-shot Sim-to-Real deployment.",
          "Deployed and optimized inference on the Jetson Orin platform, achieving real-time locomotion control at approximately 50 Hz.",
          "Implemented an end-to-end mapless navigation policy based on SRU (Spatially-Enhanced Recurrent Unit) with Sim-to-Sim deployment, enabling autonomous obstacle avoidance and target navigation using depth cameras and proprioceptive sensing.",
          "Designed a DDS–WebSocket communication architecture for low-latency data transmission between the robot and operator terminal, supporting seamless switching between teleoperation and autonomous navigation modes.",
          "Developed a multi-source visualization interface using Rerun for real-time monitoring of depth images, point clouds, robot states, and communication status, achieving end-to-end latency of approximately 30 ms.",
        ],
      },
    ],
  },
];

export const cvInternships: CVExperience[] = [
  {
    title: "DatenLord",
    org: "Embedded Engineer Intern",
    start: "02/2025",
    end: "05/2025",
    blocks: [
      {
        label: "Overview",
        items: [
          "Participated in the development of smart glasses for industrial defect detection, focusing on hardware design and embedded software development.",
        ],
      },
      {
        label: "Key Contributions",
        items: [
          "Designed PCB hardware based on ESP32, integrating audio codec chips (AIC3204), cameras, and gyroscopes.",
          "Developed embedded applications using the ESP-IDF framework, implementing photo triggering, image acquisition, and UDP image transmission.",
          "Developed drivers for AIC3204 and integrated them with the ESP-ADF audio framework for audio capture functionality.",
          "Designed an expansion PCB with USB-HUB support based on Milk-V Duo for multi-peripheral connectivity.",
          "Built Linux systems using Buildroot, and developed/debugged USB camera and USB network card drivers for image acquisition and network communication demos.",
        ],
      },
    ],
  },
  {
    title: "Sentigent Technology",
    org: "Reinforcement Learning Locomotion Algorithm Intern",
    start: "01/2026",
    end: "04/2026",
    blocks: [
      {
        label: "Overview",
        items: [
          "Participated in the development of a wheeled-legged robot control system, focusing on reinforcement learning simulation environments, Sim-to-Real transfer optimization, and classical control deployment.",
        ],
      },
      {
        label: "Key Contributions",
        items: [
          "Built reinforcement learning training environments using Isaac Lab, including simulation configuration, observation/action space design, reward engineering, and training pipeline implementation.",
          "Designed and tuned domain randomization strategies for dynamics parameters, mechanical properties, sensor noise, and external disturbances to reduce the sim-to-real gap and improve policy generalization.",
          "Developed kinematic and dynamic models for LQR control of wheeled-legged robots, and deployed control algorithms on embedded platforms.",
        ],
      },
    ],
  },
];

export const cvHonors: CVHonor[] = [
  { title: "Champion, RoboMaster Southern Regional Competition", year: "2023" },
  { title: "Top 8, RoboMaster National Competition", year: "2023" },
  { title: "First Prize, University Innovation and Entrepreneurship Star Team", year: "2023" },
  { title: "Third Place, RoboMaster Southern Regional Competition", year: "2024" },
  { title: "Top 8, RoboMaster National Competition", year: "2024" },
];

export const cvSkills: CVSkillGroup[] = [
  { category: "Programming", items: "C/C++, Python, MATLAB, Git, CMake" },
  { category: "Embedded Systems", items: "STM32, Nordic NRF Series, ESP32, FreeRTOS, ROS" },
  { category: "CAD Tools", items: "SOLIDWORKS, Onshape, Fusion 360" },
  { category: "Reinforcement Learning", items: "Isaac Sim, Isaac Lab, MuJoCo" },
];
