-- Clear existing seed data (safe for local re-seed)
DELETE FROM homepage_featured_pathways;
DELETE FROM homepage_featured_projects;
DELETE FROM pathway_categories;
DELETE FROM footer_links;
DELETE FROM site_settings;
DELETE FROM pathway_interests;
DELETE FROM pathway_resources;
DELETE FROM pathway_projects;
DELETE FROM pathway_related;
DELETE FROM pathway_technologies;
DELETE FROM project_skills;
DELETE FROM project_technologies;
DELETE FROM pathway_steps;
DELETE FROM resources;
DELETE FROM projects;
DELETE FROM skills;
DELETE FROM technologies;
DELETE FROM interests;
DELETE FROM categories;
DELETE FROM pathways;

-- Technologies
INSERT INTO technologies (id, slug, name) VALUES
  ('tech-linux', 'linux', 'Linux'),
  ('tech-ubuntu', 'ubuntu', 'Ubuntu'),
  ('tech-git', 'git', 'Git'),
  ('tech-bash', 'bash', 'Bash'),
  ('tech-docker', 'docker', 'Docker'),
  ('tech-kubernetes', 'kubernetes', 'Kubernetes'),
  ('tech-aws', 'aws', 'AWS'),
  ('tech-python', 'python', 'Python'),
  ('tech-terraform', 'terraform', 'Terraform'),
  ('tech-systemd', 'systemd', 'systemd'),
  ('tech-nginx', 'nginx', 'Nginx'),
  ('tech-ansible', 'ansible', 'Ansible'),
  ('tech-vmware', 'vmware', 'VMware'),
  ('tech-proxmox', 'proxmox', 'Proxmox'),
  ('tech-gcp', 'gcp', 'GCP'),
  ('tech-azure', 'azure', 'Azure'),
  ('tech-wireguard', 'wireguard', 'WireGuard'),
  ('tech-prometheus', 'prometheus', 'Prometheus'),
  ('tech-openstack', 'openstack', 'OpenStack');

-- Interests (onboarding)
INSERT INTO interests (id, slug, name, description, sort_order) VALUES
  ('int-linux-basics', 'linux-basics', 'Getting started with Linux', 'Build terminal confidence and core system literacy.', 1),
  ('int-sysadmin', 'system-administration', 'System administration', 'Operate servers, services, networking, and day-to-day reliability.', 2),
  ('int-devops', 'devops-automation', 'DevOps & automation', 'Connect ops skills with CI/CD, containers, and infrastructure as code.', 3),
  ('int-cloud', 'cloud-infrastructure', 'Cloud infrastructure', 'Run workloads on cloud platforms with modern delivery practices.', 4),
  ('int-homelab', 'homelab', 'Homelab & self-hosting', 'Learn by building and operating your own lab environment.', 5),
  ('int-containers', 'containers', 'Containers & orchestration', 'Package services and understand how platforms schedule them.', 6),
  ('int-security', 'security', 'Security & hardening', 'Reduce attack surface and operate systems more safely.', 7),
  ('int-networking', 'networking', 'Networking', 'Design, troubleshoot, and secure connectivity for infrastructure.', 8),
  ('int-datacentres', 'data-centres', 'Data centres', 'Understand facilities, capacity, and physical infrastructure operations.', 9);

-- Skills
INSERT INTO skills (id, slug, name, description) VALUES
  ('skill-cli', 'command-line-basics', 'Command Line Basics', 'Navigate the filesystem, run commands, and understand shells.'),
  ('skill-filesystem', 'linux-filesystem', 'Linux Filesystem', 'Understand directory layout, permissions, and ownership.'),
  ('skill-users', 'users-and-permissions', 'Users & Permissions', 'Manage users, groups, and access control.'),
  ('skill-packages', 'package-management', 'Package Management', 'Install and update software with apt and related tools.'),
  ('skill-networking', 'networking-basics', 'Networking Basics', 'IP addressing, DNS, ports, and connectivity troubleshooting.'),
  ('skill-services', 'system-services', 'System Services', 'Manage services with systemd and read logs.'),
  ('skill-storage', 'storage-and-disks', 'Storage & Disks', 'Partitions, filesystems, mounts, and basic disk health.'),
  ('skill-security', 'linux-security-basics', 'Linux Security Basics', 'SSH hardening, firewalls, and least privilege.'),
  ('skill-scripting', 'bash-scripting', 'Bash Scripting', 'Automate common admin tasks with shell scripts.'),
  ('skill-git', 'version-control-git', 'Version Control with Git', 'Track changes and collaborate with Git.'),
  ('skill-containers', 'containers-docker', 'Containers with Docker', 'Build, run, and ship applications in containers.'),
  ('skill-ci', 'ci-cd-fundamentals', 'CI/CD Fundamentals', 'Automate build, test, and deploy pipelines.'),
  ('skill-iac', 'infrastructure-as-code', 'Infrastructure as Code', 'Define infrastructure with tools like Terraform.'),
  ('skill-orchestration', 'orchestration-k8s', 'Orchestration Basics', 'Understand Kubernetes concepts and workloads.'),
  ('skill-dns', 'dns-fundamentals', 'DNS Fundamentals', 'Understand zones, records, resolution, and troubleshooting name services.'),
  ('skill-routing-firewall', 'routing-and-firewall', 'Routing & Firewall', 'Configure routing tables, nftables/iptables, and network segmentation.'),
  ('skill-identity-auth', 'identity-and-auth', 'Identity & Authentication', 'Manage users, SSH keys, PAM, and authentication flows on Linux.'),
  ('skill-logging-obs', 'logging-and-observability', 'Logging & Observability', 'Collect logs, metrics, and traces to diagnose production issues.'),
  ('skill-cloud-iam', 'cloud-iam', 'Cloud IAM', 'Design roles, policies, and least-privilege access in cloud accounts.'),
  ('skill-cloud-networking', 'cloud-networking', 'Cloud Networking', 'Build VPCs, subnets, load balancers, and hybrid connectivity.'),
  ('skill-image-build', 'image-and-build-basics', 'Image & Build Basics', 'Write Dockerfiles, optimise layers, and scan images for supply-chain risk.'),
  ('skill-virtualization', 'virtualization', 'Virtualization', 'Run VMs on hypervisors and understand resource isolation and migration.'),
  ('skill-capacity-planning', 'capacity-planning', 'Capacity Planning', 'Forecast compute, storage, and network headroom from utilisation trends.'),
  ('skill-power-cooling', 'power-and-cooling-basics', 'Power & Cooling Basics', 'Read rack power budgets, PDU layouts, and thermal constraints in facilities.'),
  ('skill-secrets', 'secrets-and-credentials', 'Secrets & Credentials', 'Store, rotate, and inject secrets without baking them into images or repos.'),
  ('skill-patch-mgmt', 'patch-and-vulnerability-mgmt', 'Patch & Vulnerability Management', 'Prioritise CVEs, schedule updates, and verify systems after patching.'),
  ('skill-cloud-cost', 'cloud-cost-basics', 'Cloud Cost Basics', 'Read bills, tag resources, and avoid the common spend traps in cloud accounts.');

-- Pathways
INSERT INTO pathways (
  id, slug, title, overview, difficulty, estimated_hours,
  why_it_matters, future_outlook, published, sort_order
) VALUES
(
  'path-linux-beginner',
  'linux-beginner',
  'Linux Beginner',
  'Build a solid foundation in Linux so you can use the terminal confidently and understand how a Linux system is organised.',
  'beginner',
  40,
  'Almost every infrastructure, cloud, and DevOps role assumes comfort with Linux. Starting here removes friction from every pathway that follows.',
  'Linux remains the default operating system for servers, containers, and cloud workloads. AI tools may help with commands, but operators still need to understand what those commands do and why systems behave the way they do. A strong Linux foundation stays relevant across careers and tooling changes.',
  1,
  1
),
(
  'path-linux-sysadmin',
  'linux-system-administrator',
  'Linux System Administrator',
  'Learn to operate Linux servers in production: services, networking, storage, security, and reliable day-to-day administration.',
  'intermediate',
  120,
  'System administration is the practical backbone of infrastructure work. Whether you stay in classic ops or move into DevOps and platform roles, these skills transfer.',
  'Pure on-prem admin work is evolving, but the core skills—reliability, observability, access control, and service ownership—remain central to cloud and platform engineering. Demand is shifting toward people who can automate and operate at scale, not away from Linux operations itself.',
  1,
  2
),
(
  'path-devops',
  'devops-engineer',
  'DevOps Engineer',
  'Connect Linux operations with automation, containers, CI/CD, and infrastructure as code to ship and run software reliably.',
  'intermediate',
  160,
  'DevOps bridges development and operations. This pathway turns Linux fluency into the ability to automate delivery and operate modern application platforms.',
  'DevOps continues to absorb platform and reliability expectations. Tooling will change, but the need for people who can automate delivery, operate containers, and keep systems healthy is durable. AI may accelerate scripting and troubleshooting, while judgment about architecture and trade-offs remains human work.',
  1,
  3
),
(
  'path-networking',
  'networking-for-infrastructure',
  'Networking for Infrastructure',
  'Go beyond ping and traceroute: understand DNS, routing, firewalls, and VPNs so you can design and troubleshoot real Linux network stacks.',
  'beginner',
  80,
  'Networking failures cause more production incidents than almost any other layer. Operators who can read routing tables, trace DNS, and segment traffic earn trust quickly.',
  'Software-defined networking and cloud VPCs change the interface, but the fundamentals—subnets, ACLs, NAT, and name resolution—stay the same. Hybrid and edge deployments keep on-prem networking skills in demand.',
  1,
  4
),
(
  'path-security',
  'linux-security',
  'Linux Security',
  'Learn to harden Linux hosts the way operators actually do it: least privilege, deny-by-default networking, readable logs, patch discipline, and a baseline you can defend in an audit.',
  'intermediate',
  120,
  'Security theatre is easy—checklists without judgement. This pathway treats security as operational work: every open port, shared credential, and unreviewed sudo rule is a decision you own. If you run servers, you are already doing security; the question is whether you are doing it deliberately.',
  'Attack tools get cheaper and faster; the durable skills are threat modelling at host and network boundaries, knowing what “normal” looks like in your logs, and shipping fixes without breaking production. AI may draft hardening snippets, but it cannot tell you which exception is justified for your environment.',
  1,
  5
),
(
  'path-cloud',
  'cloud-infrastructure',
  'Cloud Infrastructure',
  'Build cloud estates you can explain: account layout, IAM that hurts in the right places, networks that default to private, infrastructure as code you trust, and enough observability to catch cost and failure early.',
  'intermediate',
  160,
  'Clicking through a console gets a demo online. It does not get you a system you can rebuild, audit, or hand to a teammate. Cloud mistakes are expensive—over-broad IAM, public databases, and untagged spend usually hurt more than the compute bill itself.',
  'Providers will rename services; patterns stay. Landing zones, least-privilege identity, private networking, IaC, and cost visibility transfer across AWS, GCP, and Azure. The operators who thrive treat the cloud as another failure domain—not a magic datacentre that never needs ops.',
  1,
  6
),
(
  'path-containers',
  'containers-and-orchestration',
  'Containers & Orchestration',
  'Package applications in containers, build reliable images, and operate Kubernetes clusters with monitoring and delivery pipelines.',
  'intermediate',
  130,
  'Containers are the default packaging format for modern applications. Orchestration platforms expect operators who understand images, scheduling, and failure domains.',
  'Kubernetes complexity is stabilising around platform engineering teams, but Docker literacy and observability for containerised workloads remain widely required skills.',
  1,
  7
),
(
  'path-datacentre',
  'data-centre-operations',
  'Data Centre Operations',
  'Understand physical infrastructure: racks, power, cooling, virtualization, and capacity planning for on-prem and colocation environments.',
  'advanced',
  110,
  'Cloud runs on data centres. Operators who understand facilities constraints, hypervisors, and capacity planning bridge the gap between hardware reality and software demands.',
  'Edge computing and AI workloads are driving new power and cooling requirements. Hybrid estates need people who can reason about both bare metal and virtual resource pools.',
  1,
  8
);

-- Pathway technologies
INSERT INTO pathway_technologies (pathway_id, technology_id) VALUES
  ('path-linux-beginner', 'tech-linux'),
  ('path-linux-beginner', 'tech-ubuntu'),
  ('path-linux-beginner', 'tech-bash'),
  ('path-linux-sysadmin', 'tech-linux'),
  ('path-linux-sysadmin', 'tech-ubuntu'),
  ('path-linux-sysadmin', 'tech-bash'),
  ('path-linux-sysadmin', 'tech-systemd'),
  ('path-linux-sysadmin', 'tech-nginx'),
  ('path-linux-sysadmin', 'tech-proxmox'),
  ('path-devops', 'tech-linux'),
  ('path-devops', 'tech-git'),
  ('path-devops', 'tech-docker'),
  ('path-devops', 'tech-kubernetes'),
  ('path-devops', 'tech-terraform'),
  ('path-devops', 'tech-aws'),
  ('path-devops', 'tech-ansible'),
  ('path-networking', 'tech-linux'),
  ('path-networking', 'tech-ubuntu'),
  ('path-networking', 'tech-nginx'),
  ('path-networking', 'tech-wireguard'),
  ('path-security', 'tech-linux'),
  ('path-security', 'tech-ubuntu'),
  ('path-security', 'tech-bash'),
  ('path-security', 'tech-systemd'),
  ('path-cloud', 'tech-aws'),
  ('path-cloud', 'tech-gcp'),
  ('path-cloud', 'tech-azure'),
  ('path-cloud', 'tech-terraform'),
  ('path-cloud', 'tech-docker'),
  ('path-cloud', 'tech-ansible'),
  ('path-containers', 'tech-docker'),
  ('path-containers', 'tech-kubernetes'),
  ('path-containers', 'tech-prometheus'),
  ('path-containers', 'tech-git'),
  ('path-containers', 'tech-linux'),
  ('path-datacentre', 'tech-vmware'),
  ('path-datacentre', 'tech-proxmox'),
  ('path-datacentre', 'tech-openstack'),
  ('path-datacentre', 'tech-linux');

-- Pathway interests
INSERT INTO pathway_interests (pathway_id, interest_id) VALUES
  ('path-linux-beginner', 'int-linux-basics'),
  ('path-linux-beginner', 'int-homelab'),
  ('path-linux-sysadmin', 'int-sysadmin'),
  ('path-linux-sysadmin', 'int-homelab'),
  ('path-linux-sysadmin', 'int-security'),
  ('path-linux-sysadmin', 'int-linux-basics'),
  ('path-linux-sysadmin', 'int-networking'),
  ('path-devops', 'int-devops'),
  ('path-devops', 'int-cloud'),
  ('path-devops', 'int-containers'),
  ('path-devops', 'int-sysadmin'),
  ('path-networking', 'int-networking'),
  ('path-networking', 'int-sysadmin'),
  ('path-networking', 'int-homelab'),
  ('path-networking', 'int-linux-basics'),
  ('path-security', 'int-security'),
  ('path-security', 'int-sysadmin'),
  ('path-security', 'int-networking'),
  ('path-cloud', 'int-cloud'),
  ('path-cloud', 'int-devops'),
  ('path-cloud', 'int-sysadmin'),
  ('path-containers', 'int-containers'),
  ('path-containers', 'int-devops'),
  ('path-containers', 'int-cloud'),
  ('path-datacentre', 'int-datacentres'),
  ('path-datacentre', 'int-sysadmin'),
  ('path-datacentre', 'int-networking');

-- Pathway steps: Linux Beginner
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-lb-1', 'path-linux-beginner', 'skill-cli', 'Command Line Basics', 'Get comfortable with the shell, navigation, and everyday commands.', 'skill', 1),
  ('step-lb-2', 'path-linux-beginner', 'skill-filesystem', 'Linux Filesystem', 'Learn where things live and how permissions protect files.', 'skill', 2),
  ('step-lb-3', 'path-linux-beginner', 'skill-packages', 'Package Management', 'Install software and keep a system updated safely.', 'skill', 3),
  ('step-lb-4', 'path-linux-beginner', 'skill-users', 'Users & Permissions', 'Understand identity, ownership, and least privilege on a single machine.', 'skill', 4),
  ('step-lb-5', 'path-linux-beginner', 'skill-scripting', 'Bash Scripting', 'Automate small tasks and reduce repetitive work.', 'skill', 5),
  ('step-lb-6', 'path-linux-beginner', NULL, 'First Comfortable Linux Setup', 'Install a distro (or use a VM/WSL), customise your shell, and document what you learned.', 'milestone', 6);

-- Pathway steps: Linux Sysadmin
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-sa-1', 'path-linux-sysadmin', 'skill-cli', 'Solid Command Line Fluency', 'Work quickly in the shell under pressure.', 'skill', 1),
  ('step-sa-2', 'path-linux-sysadmin', 'skill-services', 'System Services', 'Manage daemons with systemd and diagnose failures from logs.', 'skill', 2),
  ('step-sa-3', 'path-linux-sysadmin', 'skill-networking', 'Networking Basics', 'Trace connectivity issues from DNS to ports and firewalls.', 'skill', 3),
  ('step-sa-4', 'path-linux-sysadmin', 'skill-storage', 'Storage & Disks', 'Mount disks, monitor capacity, and understand filesystem trade-offs.', 'skill', 4),
  ('step-sa-5', 'path-linux-sysadmin', 'skill-security', 'Linux Security Basics', 'Harden SSH, apply updates, and reduce attack surface.', 'skill', 5),
  ('step-sa-6', 'path-linux-sysadmin', 'skill-scripting', 'Operational Scripting', 'Write maintainable scripts for backups, checks, and routine ops.', 'skill', 6),
  ('step-sa-7', 'path-linux-sysadmin', NULL, 'Run a Small Production-Like Server', 'Deploy a web service with logging, updates, and a basic backup plan.', 'milestone', 7);

-- Pathway steps: DevOps
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-do-1', 'path-devops', 'skill-cli', 'Linux Fluency', 'Operate comfortably on Linux hosts and jump boxes.', 'skill', 1),
  ('step-do-2', 'path-devops', 'skill-git', 'Version Control with Git', 'Collaborate on infrastructure and application change with Git.', 'skill', 2),
  ('step-do-3', 'path-devops', 'skill-containers', 'Containers with Docker', 'Package and run services consistently across environments.', 'skill', 3),
  ('step-do-4', 'path-devops', 'skill-ci', 'CI/CD Fundamentals', 'Automate verification and delivery with pipelines.', 'skill', 4),
  ('step-do-5', 'path-devops', 'skill-iac', 'Infrastructure as Code', 'Define reproducible infrastructure instead of clicking through consoles.', 'skill', 5),
  ('step-do-6', 'path-devops', 'skill-orchestration', 'Orchestration Basics', 'Understand how Kubernetes schedules and heals workloads.', 'skill', 6),
  ('step-do-7', 'path-devops', NULL, 'End-to-End Delivery Path', 'Ship an app from Git to a running environment with automated checks.', 'milestone', 7);

-- Pathway steps: Networking for Infrastructure
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-net-1', 'path-networking', 'skill-networking', 'Networking Basics', 'Master IP addressing, CIDR, ports, and the tools operators reach for first.', 'skill', 1),
  ('step-net-2', 'path-networking', 'skill-dns', 'DNS Fundamentals', 'Configure zones, understand record types, and trace resolution failures.', 'skill', 2),
  ('step-net-3', 'path-networking', 'skill-routing-firewall', 'Routing & Firewall', 'Read routing tables, write nftables rules, and segment traffic safely.', 'skill', 3),
  ('step-net-4', 'path-networking', 'skill-services', 'Network Services on Linux', 'Run and troubleshoot DHCP, reverse proxies, and systemd-networkd.', 'skill', 4),
  ('step-net-5', 'path-networking', 'skill-scripting', 'Network Automation Scripts', 'Automate health checks, DNS updates, and firewall audits with Bash.', 'skill', 5),
  ('step-net-6', 'path-networking', NULL, 'Segmented Lab Network', 'Build a multi-subnet lab with DNS, firewall rules, and a VPN tunnel.', 'milestone', 6);

-- Pathway steps: Linux Security
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-sec-1', 'path-security', 'skill-security', 'Threat model the host', 'List what the machine exposes, who can reach it, and what compromise would look like before you harden anything.', 'skill', 1),
  ('step-sec-2', 'path-security', 'skill-identity-auth', 'Identity that you can defend', 'SSH keys, sudoers, service accounts, and PAM—designed so every privileged action leaves a trail.', 'skill', 2),
  ('step-sec-3', 'path-security', 'skill-routing-firewall', 'Deny-by-default networking', 'Close every path you do not need. Log drops. Prefer host firewalls plus segmentation over hoping the perimeter holds.', 'skill', 3),
  ('step-sec-4', 'path-security', 'skill-secrets', 'Secrets without folklore', 'Stop storing passwords in shell history and env files. Practise rotation, runtime injection, and emergency revoke.', 'skill', 4),
  ('step-sec-5', 'path-security', 'skill-logging-obs', 'Logs that answer incidents', 'Centralise auth and sudo logs, know the queries you will run at 2am, and alert on patterns—not every noise event.', 'skill', 5),
  ('step-sec-6', 'path-security', 'skill-patch-mgmt', 'Patch with intent', 'Triage CVEs against exposure, schedule updates, and verify services after reboot—not apt upgrade and hope.', 'skill', 6),
  ('step-sec-7', 'path-security', 'skill-scripting', 'Repeatable audits', 'Turn your baseline into a scripted check (Lynis or CIS-style) so drift shows up before an auditor does.', 'skill', 7),
  ('step-sec-8', 'path-security', NULL, 'Ship a defended baseline', 'Harden one internet-facing host, prove the audit, document every exception, and practise a credential revoke drill.', 'milestone', 8);

-- Pathway steps: Cloud Infrastructure
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-cl-1', 'path-cloud', 'skill-cloud-iam', 'IAM before compute', 'Design org and account structure and roles first. If everyone is admin, you do not have a cloud estate—you have a shared laptop in the sky.', 'skill', 1),
  ('step-cl-2', 'path-cloud', 'skill-cloud-networking', 'Private by default', 'VPCs, subnets, security groups, and egress paths that make public exposure an explicit choice—not the default click.', 'skill', 2),
  ('step-cl-3', 'path-cloud', 'skill-iac', 'Rebuildable infrastructure', 'Terraform (or equivalent) that another engineer can apply from a clean state. No snowflake console clicks in the critical path.', 'skill', 3),
  ('step-cl-4', 'path-cloud', 'skill-logging-obs', 'Audit and operate', 'CloudTrail or Cloud Audit Logs, metrics, and alarms for the failure modes you actually care about.', 'skill', 4),
  ('step-cl-5', 'path-cloud', 'skill-cloud-cost', 'Cost as an ops signal', 'Tags, budgets, and the habit of asking why this is still running before the invoice asks for you.', 'skill', 5),
  ('step-cl-6', 'path-cloud', 'skill-secrets', 'Cloud secrets hygiene', 'Instance roles over long-lived keys; secret managers over baked env vars; rotate when people leave.', 'skill', 6),
  ('step-cl-7', 'path-cloud', 'skill-containers', 'Managed compute without mythology', 'Run a containerised or VM workload on managed services with the IAM and network model you designed above.', 'skill', 7),
  ('step-cl-8', 'path-cloud', NULL, 'Landing-zone mini estate', 'Deliver a tagged, private, IaC-defined environment with a bastion or SSM path, audit logging on, and a tear-down plan.', 'milestone', 8);

-- Pathway steps: Containers & Orchestration
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-ct-1', 'path-containers', 'skill-containers', 'Containers with Docker', 'Run, link, and persist data for multi-container applications.', 'skill', 1),
  ('step-ct-2', 'path-containers', 'skill-image-build', 'Image & Build Basics', 'Write multi-stage Dockerfiles, pin base images, and scan for CVEs.', 'skill', 2),
  ('step-ct-3', 'path-containers', 'skill-orchestration', 'Orchestration Basics', 'Deploy workloads, services, and ingress on a Kubernetes cluster.', 'skill', 3),
  ('step-ct-4', 'path-containers', 'skill-ci', 'CI/CD for Containers', 'Build, test, and push images through automated pipelines.', 'skill', 4),
  ('step-ct-5', 'path-containers', 'skill-logging-obs', 'Container Observability', 'Collect metrics and logs with Prometheus and structured logging.', 'skill', 5),
  ('step-ct-6', 'path-containers', 'skill-git', 'GitOps Workflow', 'Manage cluster state from version-controlled manifests.', 'skill', 6),
  ('step-ct-7', 'path-containers', NULL, 'Production-Like Cluster Workload', 'Run a monitored app on Kubernetes with health checks and rollbacks.', 'milestone', 7);

-- Pathway steps: Data Centre Operations
INSERT INTO pathway_steps (id, pathway_id, skill_id, title, summary, step_type, position) VALUES
  ('step-dc-1', 'path-datacentre', 'skill-virtualization', 'Virtualization', 'Provision VMs on Proxmox or VMware and understand resource pools.', 'skill', 1),
  ('step-dc-2', 'path-datacentre', 'skill-networking', 'Data Centre Networking', 'Understand top-of-rack switching, VLANs, and spine-leaf basics.', 'skill', 2),
  ('step-dc-3', 'path-datacentre', 'skill-storage', 'Storage at Scale', 'Plan SAN/NAS capacity, RAID levels, and backup windows.', 'skill', 3),
  ('step-dc-4', 'path-datacentre', 'skill-capacity-planning', 'Capacity Planning', 'Forecast growth from utilisation trends and headroom targets.', 'skill', 4),
  ('step-dc-5', 'path-datacentre', 'skill-power-cooling', 'Power & Cooling Basics', 'Calculate rack kW, PDU redundancy, and hot/cold aisle constraints.', 'skill', 5),
  ('step-dc-6', 'path-datacentre', 'skill-logging-obs', 'Facilities Observability', 'Monitor environmental sensors, UPS status, and hardware health.', 'skill', 6),
  ('step-dc-7', 'path-datacentre', NULL, 'Rack & Capacity Design', 'Produce a rack elevation, power budget, and 12-month growth plan.', 'milestone', 7);

-- Projects
INSERT INTO projects (id, slug, title, summary, difficulty, estimated_hours) VALUES
  ('proj-homelab', 'personal-linux-homelab', 'Personal Linux Homelab', 'Set up a Linux VM or spare machine, practise users, packages, and basic networking.', 'beginner', 12),
  ('proj-dotfiles', 'dotfiles-and-shell', 'Dotfiles & Shell Setup', 'Create a portable shell config repo and document your workflow.', 'beginner', 6),
  ('proj-webserver', 'hardened-nginx-server', 'Hardened Nginx Server', 'Serve a static site behind Nginx with SSH hardening and automatic updates.', 'intermediate', 16),
  ('proj-backup', 'backup-and-restore-drill', 'Backup & Restore Drill', 'Script backups for a service and prove you can restore them.', 'intermediate', 10),
  ('proj-docker-app', 'containerised-app-stack', 'Containerised App Stack', 'Docker Compose a small multi-service app with volumes and health checks.', 'intermediate', 14),
  ('proj-pipeline', 'git-to-deploy-pipeline', 'Git-to-Deploy Pipeline', 'Build a CI pipeline that tests and deploys a containerised service.', 'intermediate', 20),
  ('proj-lan-lab', 'home-lan-lab', 'Home LAN Lab', 'Build a multi-subnet lab with static routes, local DNS, and firewall zones.', 'beginner', 14),
  ('proj-vpn-gateway', 'wireguard-vpn-gateway', 'WireGuard VPN Gateway', 'Deploy a WireGuard server, configure clients, and restrict access by subnet.', 'intermediate', 10),
  ('proj-security-audit', 'linux-security-audit', 'Linux Security Audit', 'Run Lynis or CIS-style checks, remediate what matters, and write an exception log for everything you leave open—on purpose.', 'intermediate', 14),
  ('proj-fail2ban-stack', 'intrusion-detection-baseline', 'Intrusion Detection Baseline', 'Wire fail2ban to auth logs, prove lockouts work, and document false-positive handling before you trust the alerts.', 'intermediate', 10),
  ('proj-secret-rotate', 'credential-revoke-drill', 'Credential Revoke Drill', 'Plant a throwaway SSH key and API token, then practise full revoke and access verification under a time box.', 'intermediate', 6),
  ('proj-vpc-terraform', 'terraform-vpc-baseline', 'Terraform VPC Baseline', 'Provision public/private subnets, NAT or equivalent egress, and a controlled admin path—entirely from code you can destroy and rebuild.', 'intermediate', 20),
  ('proj-cloud-vm-stack', 'cloud-vm-with-iam', 'Cloud VM with IAM', 'Launch compute with an instance role (no long-lived keys), private networking, and audit logging you can query.', 'intermediate', 14),
  ('proj-cloud-budget', 'tagged-budget-alarm', 'Tagged Budget Alarm', 'Tag every resource in a small stack, set a budget alert, and force a cleanup when the alarm fires.', 'beginner', 6),
  ('proj-k8s-homelab', 'kubernetes-homelab-cluster', 'Kubernetes Homelab Cluster', 'Bootstrap a small K8s cluster, deploy an app, and configure ingress.', 'intermediate', 20),
  ('proj-prometheus-stack', 'container-monitoring-stack', 'Container Monitoring Stack', 'Deploy Prometheus and Grafana to monitor containerised workloads.', 'intermediate', 14),
  ('proj-rack-design', 'rack-capacity-plan', 'Rack Capacity Plan', 'Design a 42U rack layout with power budget, network uplinks, and growth headroom.', 'advanced', 10),
  ('proj-hypervisor-cluster', 'proxmox-hypervisor-cluster', 'Proxmox Hypervisor Cluster', 'Build a two-node Proxmox cluster with shared storage and VM migration.', 'advanced', 24);

INSERT INTO project_skills (project_id, skill_id) VALUES
  ('proj-homelab', 'skill-cli'),
  ('proj-homelab', 'skill-filesystem'),
  ('proj-homelab', 'skill-packages'),
  ('proj-dotfiles', 'skill-cli'),
  ('proj-dotfiles', 'skill-scripting'),
  ('proj-dotfiles', 'skill-git'),
  ('proj-webserver', 'skill-services'),
  ('proj-webserver', 'skill-networking'),
  ('proj-webserver', 'skill-security'),
  ('proj-backup', 'skill-scripting'),
  ('proj-backup', 'skill-storage'),
  ('proj-docker-app', 'skill-containers'),
  ('proj-docker-app', 'skill-git'),
  ('proj-pipeline', 'skill-ci'),
  ('proj-pipeline', 'skill-containers'),
  ('proj-pipeline', 'skill-git'),
  ('proj-lan-lab', 'skill-networking'),
  ('proj-lan-lab', 'skill-dns'),
  ('proj-lan-lab', 'skill-routing-firewall'),
  ('proj-vpn-gateway', 'skill-routing-firewall'),
  ('proj-vpn-gateway', 'skill-networking'),
  ('proj-vpn-gateway', 'skill-security'),
  ('proj-security-audit', 'skill-security'),
  ('proj-security-audit', 'skill-identity-auth'),
  ('proj-security-audit', 'skill-scripting'),
  ('proj-security-audit', 'skill-patch-mgmt'),
  ('proj-fail2ban-stack', 'skill-logging-obs'),
  ('proj-fail2ban-stack', 'skill-security'),
  ('proj-secret-rotate', 'skill-secrets'),
  ('proj-secret-rotate', 'skill-identity-auth'),
  ('proj-vpc-terraform', 'skill-cloud-networking'),
  ('proj-vpc-terraform', 'skill-iac'),
  ('proj-vpc-terraform', 'skill-cloud-iam'),
  ('proj-cloud-vm-stack', 'skill-cloud-iam'),
  ('proj-cloud-vm-stack', 'skill-cloud-networking'),
  ('proj-cloud-vm-stack', 'skill-secrets'),
  ('proj-cloud-budget', 'skill-cloud-cost'),
  ('proj-cloud-budget', 'skill-iac'),
  ('proj-k8s-homelab', 'skill-orchestration'),
  ('proj-k8s-homelab', 'skill-containers'),
  ('proj-prometheus-stack', 'skill-logging-obs'),
  ('proj-prometheus-stack', 'skill-containers'),
  ('proj-rack-design', 'skill-capacity-planning'),
  ('proj-rack-design', 'skill-power-cooling'),
  ('proj-hypervisor-cluster', 'skill-virtualization'),
  ('proj-hypervisor-cluster', 'skill-storage');

INSERT INTO project_technologies (project_id, technology_id) VALUES
  ('proj-homelab', 'tech-linux'),
  ('proj-homelab', 'tech-ubuntu'),
  ('proj-dotfiles', 'tech-bash'),
  ('proj-dotfiles', 'tech-git'),
  ('proj-webserver', 'tech-nginx'),
  ('proj-webserver', 'tech-linux'),
  ('proj-webserver', 'tech-systemd'),
  ('proj-backup', 'tech-bash'),
  ('proj-backup', 'tech-linux'),
  ('proj-docker-app', 'tech-docker'),
  ('proj-docker-app', 'tech-git'),
  ('proj-pipeline', 'tech-git'),
  ('proj-pipeline', 'tech-docker'),
  ('proj-lan-lab', 'tech-linux'),
  ('proj-vpn-gateway', 'tech-wireguard'),
  ('proj-vpn-gateway', 'tech-linux'),
  ('proj-security-audit', 'tech-linux'),
  ('proj-fail2ban-stack', 'tech-linux'),
  ('proj-secret-rotate', 'tech-linux'),
  ('proj-vpc-terraform', 'tech-terraform'),
  ('proj-vpc-terraform', 'tech-aws'),
  ('proj-cloud-vm-stack', 'tech-aws'),
  ('proj-cloud-vm-stack', 'tech-linux'),
  ('proj-cloud-budget', 'tech-aws'),
  ('proj-cloud-budget', 'tech-terraform'),
  ('proj-k8s-homelab', 'tech-kubernetes'),
  ('proj-k8s-homelab', 'tech-docker'),
  ('proj-prometheus-stack', 'tech-prometheus'),
  ('proj-prometheus-stack', 'tech-docker'),
  ('proj-rack-design', 'tech-proxmox'),
  ('proj-hypervisor-cluster', 'tech-proxmox'),
  ('proj-hypervisor-cluster', 'tech-linux');

INSERT INTO pathway_projects (pathway_id, project_id, position) VALUES
  ('path-linux-beginner', 'proj-homelab', 1),
  ('path-linux-beginner', 'proj-dotfiles', 2),
  ('path-linux-sysadmin', 'proj-webserver', 1),
  ('path-linux-sysadmin', 'proj-backup', 2),
  ('path-devops', 'proj-docker-app', 1),
  ('path-devops', 'proj-pipeline', 2),
  ('path-networking', 'proj-lan-lab', 1),
  ('path-networking', 'proj-vpn-gateway', 2),
  ('path-security', 'proj-security-audit', 1),
  ('path-security', 'proj-fail2ban-stack', 2),
  ('path-security', 'proj-secret-rotate', 3),
  ('path-cloud', 'proj-vpc-terraform', 1),
  ('path-cloud', 'proj-cloud-vm-stack', 2),
  ('path-cloud', 'proj-cloud-budget', 3),
  ('path-containers', 'proj-k8s-homelab', 1),
  ('path-containers', 'proj-prometheus-stack', 2),
  ('path-datacentre', 'proj-rack-design', 1),
  ('path-datacentre', 'proj-hypervisor-cluster', 2);

-- Resources
-- body empty => list links straight to external url
-- body set => list opens /resources/:slug details page (url optional)
INSERT INTO resources (id, slug, title, url, resource_type, description, body) VALUES
  ('res-tldp-intro', 'introduction-to-linux-tldp', 'Introduction to Linux (TLDP)', 'https://tldp.org/LDP/intro-linux/html/', 'docs', 'Classic free introduction to Linux concepts and the command line.', ''),
  ('res-ubuntu-server', 'ubuntu-server-guide', 'Ubuntu Server Guide', 'https://ubuntu.com/server/docs', 'docs', 'Official Ubuntu server documentation for installs and administration.', ''),
  ('res-man7', 'man7-linux-man-pages', 'man7.org Linux man-pages', 'https://man7.org/linux/man-pages/', 'docs', 'Authoritative man pages for core Linux commands and APIs.', ''),
  ('res-systemd', 'systemd-documentation', 'systemd documentation', 'https://systemd.io/', 'docs', 'Official docs for service management on modern Linux.', ''),
  ('res-ssh-hard', 'mozilla-ssh-guidelines', 'Mozilla SSH Guidelines', 'https://wiki.mozilla.org/Security/Guidelines/OpenSSH', 'docs', 'Practical SSH hardening recommendations.', ''),
  ('res-docker-getstarted', 'docker-get-started', 'Docker Get Started', 'https://docs.docker.com/get-started/', 'docs', 'Official Docker orientation for images, containers, and Compose.', ''),
  ('res-k8s-basics', 'kubernetes-basics', 'Kubernetes Basics', 'https://kubernetes.io/docs/tutorials/kubernetes-basics/', 'docs', 'Hands-on Kubernetes concepts from the official docs.', ''),
  ('res-terraform', 'terraform-tutorials', 'Terraform Tutorials', 'https://developer.hashicorp.com/terraform/tutorials', 'docs', 'Official Terraform learning path for IaC fundamentals.', ''),
  ('res-git-book', 'pro-git-book', 'Pro Git Book', 'https://git-scm.com/book/en/v2', 'book', 'Free comprehensive book on Git.', ''),
  ('res-linuxjourney', 'linux-journey', 'Linux Journey', 'https://linuxjourney.com/', 'course', 'Friendly structured lessons for Linux beginners.', ''),
  ('res-networking-crash', 'networking-crash-course', 'Computer Networking Crash Course (YouTube)', 'https://www.youtube.com/watch?v=qiQR5rTSshw', 'video', 'High-level networking overview useful before sysadmin work.', ''),
  ('res-twelve-factor', 'twelve-factor-app', 'The Twelve-Factor App', 'https://12factor.net/', 'blog', 'Enduring principles for app delivery and ops collaboration.', ''),
  (
    'res-first-linux-setup',
    'first-comfortable-linux-setup',
    'First Comfortable Linux Setup',
    '',
    'other',
    'A LinuxDive-written checklist for your first workable Linux environment.',
    'Use this checklist to build a comfortable first Linux setup without chasing random tutorials.

1. Choose one environment and stick with it for two weeks: a local VM, WSL, or a cheap VPS.
2. Create a non-root user with sudo, then stop using root for daily work.
3. Update the system, install your editor, and configure a simple shell prompt.
4. Practise the same ten commands until they feel automatic: ls, cd, pwd, mkdir, cp, mv, rm, cat, less, man.
5. Write a short notes file describing how you log in, where your files live, and how you update packages.

When you can do those steps without panic, move on to the next roadmap skill. This resource lives on LinuxDive—there is no external link required.'
  ),
  (
    'res-ssh-hardening-notes',
    'ssh-hardening-notes',
    'SSH Hardening Notes',
    'https://wiki.mozilla.org/Security/Guidelines/OpenSSH',
    'docs',
    'LinuxDive notes on hardening SSH, with a link to Mozilla''s guidelines for the full detail.',
    'Before you expose a server to the internet, lock down SSH.

Recommended baseline:
- Disable password authentication once key-based login works
- Disable root login
- Keep the SSH daemon updated
- Consider a non-default port only as a minor obscurity measure—not as real security
- Use fail2ban or equivalent rate limiting if you expect noisy scans

Read the external Mozilla guidelines for concrete sshd_config values, then apply them carefully and keep a second session open while you test.'
  ),
  ('res-cloudflare-dns', 'cloudflare-learning-dns', 'Cloudflare Learning: DNS', 'https://www.cloudflare.com/learning/dns/what-is-dns/', 'docs', 'Clear primer on DNS concepts, record types, and resolution.', ''),
  ('res-wireguard-quickstart', 'wireguard-quickstart', 'WireGuard Quick Start', 'https://www.wireguard.com/quickstart/', 'docs', 'Official WireGuard installation and configuration guide.', ''),
  ('res-nftables-wiki', 'nftables-wiki', 'nftables Wiki', 'https://wiki.nftables.org/wiki-nftables/index.php/Main_Page', 'docs', 'Reference for modern Linux firewall rule syntax and examples.', ''),
  ('res-ip-command', 'ip-route-command-guide', 'ip-route(8) Man Page', 'https://man7.org/linux/man-pages/man8/ip-route.8.html', 'docs', 'Authoritative reference for Linux routing table management.', ''),
  ('res-dns-bind9', 'bind9-administrators-guide', 'BIND 9 Administrator Reference Manual', 'https://bind9.readthedocs.io/en/latest/', 'docs', 'Deep reference for running and troubleshooting DNS with BIND.', ''),
  ('res-cis-benchmark', 'cis-ubuntu-benchmark', 'CIS Ubuntu Linux Benchmark', 'https://www.cisecurity.org/cis-benchmarks', 'docs', 'Industry-standard hardening checklist for Ubuntu systems.', ''),
  ('res-lynis', 'lynis-auditing-tool', 'Lynis Security Auditing', 'https://cisofy.com/lynis/', 'docs', 'Open-source security auditing tool for Unix systems.', ''),
  ('res-fail2ban', 'fail2ban-documentation', 'fail2ban Documentation', 'https://fail2ban.readthedocs.io/en/latest/', 'docs', 'Configure intrusion prevention based on log patterns.', ''),
  ('res-auth-logs', 'linux-auth-log-guide', 'Understanding Linux Auth Logs', 'https://www.loggly.com/ultimate-guide/linux-logging-basics/', 'blog', 'How to read and forward authentication log events.', ''),
  ('res-aws-iam', 'aws-iam-best-practices', 'AWS IAM Best Practices', 'https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html', 'docs', 'Official guidance on roles, policies, and least privilege in AWS.', ''),
  ('res-gcp-iam', 'gcp-iam-overview', 'GCP IAM Overview', 'https://cloud.google.com/iam/docs/overview', 'docs', 'Google Cloud identity and access management fundamentals.', ''),
  ('res-azure-iam', 'azure-rbac-overview', 'Azure RBAC Overview', 'https://learn.microsoft.com/en-us/azure/role-based-access-control/overview', 'docs', 'Role-based access control model for Azure resources.', ''),
  ('res-aws-vpc', 'aws-vpc-user-guide', 'AWS VPC User Guide', 'https://docs.aws.amazon.com/vpc/latest/userguide/', 'docs', 'Design virtual networks, subnets, and routing in AWS.', ''),
  ('res-terraform-aws', 'terraform-aws-getting-started', 'Terraform AWS Getting Started', 'https://developer.hashicorp.com/terraform/tutorials/aws-get-started', 'docs', 'Hands-on Terraform tutorial for AWS infrastructure.', ''),
  ('res-prometheus-docs', 'prometheus-getting-started', 'Prometheus Getting Started', 'https://prometheus.io/docs/prometheus/latest/getting_started/', 'docs', 'Install Prometheus and write your first PromQL queries.', ''),
  ('res-dockerfile-best', 'dockerfile-best-practices', 'Dockerfile Best Practices', 'https://docs.docker.com/build/building/best-practices/', 'docs', 'Official guidance on efficient and secure image builds.', ''),
  ('res-k8s-production', 'kubernetes-production-patterns', 'Kubernetes Production Patterns', 'https://kubernetes.io/docs/setup/production-environment/', 'docs', 'Recommendations for running Kubernetes in production.', ''),
  ('res-proxmox-wiki', 'proxmox-wiki', 'Proxmox VE Wiki', 'https://pve.proxmox.com/wiki/Main_Page', 'docs', 'Official documentation for Proxmox virtualization platform.', ''),
  ('res-openstack-ops', 'openstack-operations-guide', 'OpenStack Operations Guide', 'https://docs.openstack.org/operations-guide/', 'docs', 'Operate and troubleshoot OpenStack cloud deployments.', ''),
  ('res-uptime-institute', 'uptime-institute-tier-basics', 'Uptime Institute Tier Standards', 'https://uptimeinstitute.com/tiers', 'docs', 'Overview of data centre tier classifications and reliability.', ''),
  ('res-capacity-planning', 'google-capacity-planning', 'Google SRE: Capacity Planning', 'https://sre.google/sre-book/managing-load/', 'book', 'SRE chapter on forecasting and provisioning capacity.', ''),
  (
    'res-security-baseline-notes',
    'linuxdive-security-baseline',
    'LinuxDive: Host Security Baseline',
    '',
    'other',
    'Opinionated checklist for hardening a Linux host you actually put on the internet.',
    'This is not a CIS clone. It is the minimum LinuxDive expects before you call a host “production-ready”.

1. Threat model in one page: services listening, who can reach them, what data lives here, how you would notice compromise.
2. Identity: no password SSH; no root login; sudo for named humans; service accounts without shell where possible.
3. Network: host firewall deny-by-default; only required ports; log drops; prefer private networks over public IP for admin.
4. Secrets: nothing long-lived in git, shell history, or world-readable env files; know how to revoke in under fifteen minutes.
5. Patching: know your update cadence; reboot windows; verify services after kernel updates.
6. Evidence: Lynis or equivalent run, findings triaged, exceptions written down with an owner and a revisit date.

If you skip the exception log, you do not have a baseline—you have vibes.'
  ),
  (
    'res-cloud-landing-notes',
    'linuxdive-cloud-landing-zone',
    'LinuxDive: Mini Landing Zone',
    '',
    'other',
    'What “good enough” looks like for a small cloud environment before you add product complexity.',
    'Aim for rebuildable, boring, and private. Skip multi-account org charts until the basics work.

Must-haves:
- Separate admin identity from workload identity (roles/instance profiles, not shared access keys)
- Network: private subnets for compute; public only where ingress is intentional
- Everything important created by IaC with a destroy path you have actually run
- Audit logging enabled and you know one query that answers “who changed this?”
- Tags + a budget alarm so forgotten resources surface within days, not quarters

Anti-patterns LinuxDive will push back on:
- Admin for everyone “just for now”
- Databases or Redis with 0.0.0.0/0 security groups
- Terraform state that only lives on one laptop
- Long-lived access keys checked into CI

Pick one cloud provider for this pathway and go deep. Multi-cloud theatre can wait.'
  ),
  ('res-nist-800-123', 'nist-sp-800-123', 'NIST SP 800-123: Server Security', 'https://csrc.nist.gov/pubs/sp/800/123/final', 'docs', 'Clear federal guidance on securing general-purpose servers—still useful framing.', ''),
  ('res-owasp-secrets', 'owasp-secrets-management', 'OWASP Secrets Management Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html', 'docs', 'Practical patterns for handling credentials and keys.', ''),
  ('res-aws-well-architected-sec', 'aws-well-architected-security', 'AWS Well-Architected: Security Pillar', 'https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html', 'docs', 'Security design principles that translate well beyond AWS naming.', ''),
  ('res-gcp-cost', 'gcp-cost-management', 'GCP Cost Management', 'https://cloud.google.com/cost-management/docs', 'docs', 'Budgets, labels, and cost visibility on Google Cloud.', '');

INSERT INTO pathway_resources (pathway_id, resource_id, position) VALUES
  ('path-linux-beginner', 'res-linuxjourney', 1),
  ('path-linux-beginner', 'res-tldp-intro', 2),
  ('path-linux-beginner', 'res-ubuntu-server', 3),
  ('path-linux-beginner', 'res-man7', 4),
  ('path-linux-beginner', 'res-first-linux-setup', 5),
  ('path-linux-sysadmin', 'res-ubuntu-server', 1),
  ('path-linux-sysadmin', 'res-systemd', 2),
  ('path-linux-sysadmin', 'res-ssh-hard', 3),
  ('path-linux-sysadmin', 'res-ssh-hardening-notes', 4),
  ('path-linux-sysadmin', 'res-man7', 5),
  ('path-linux-sysadmin', 'res-networking-crash', 6),
  ('path-devops', 'res-git-book', 1),
  ('path-devops', 'res-docker-getstarted', 2),
  ('path-devops', 'res-k8s-basics', 3),
  ('path-devops', 'res-terraform', 4),
  ('path-devops', 'res-twelve-factor', 5),
  ('path-networking', 'res-networking-crash', 1),
  ('path-networking', 'res-cloudflare-dns', 2),
  ('path-networking', 'res-dns-bind9', 3),
  ('path-networking', 'res-nftables-wiki', 4),
  ('path-networking', 'res-wireguard-quickstart', 5),
  ('path-networking', 'res-ip-command', 6),
  ('path-security', 'res-security-baseline-notes', 1),
  ('path-security', 'res-ssh-hardening-notes', 2),
  ('path-security', 'res-ssh-hard', 3),
  ('path-security', 'res-cis-benchmark', 4),
  ('path-security', 'res-lynis', 5),
  ('path-security', 'res-fail2ban', 6),
  ('path-security', 'res-owasp-secrets', 7),
  ('path-security', 'res-nist-800-123', 8),
  ('path-security', 'res-auth-logs', 9),
  ('path-cloud', 'res-cloud-landing-notes', 1),
  ('path-cloud', 'res-aws-iam', 2),
  ('path-cloud', 'res-aws-well-architected-sec', 3),
  ('path-cloud', 'res-aws-vpc', 4),
  ('path-cloud', 'res-terraform-aws', 5),
  ('path-cloud', 'res-terraform', 6),
  ('path-cloud', 'res-gcp-iam', 7),
  ('path-cloud', 'res-azure-iam', 8),
  ('path-cloud', 'res-gcp-cost', 9),
  ('path-containers', 'res-docker-getstarted', 1),
  ('path-containers', 'res-dockerfile-best', 2),
  ('path-containers', 'res-k8s-basics', 3),
  ('path-containers', 'res-k8s-production', 4),
  ('path-containers', 'res-prometheus-docs', 5),
  ('path-datacentre', 'res-proxmox-wiki', 1),
  ('path-datacentre', 'res-openstack-ops', 2),
  ('path-datacentre', 'res-uptime-institute', 3),
  ('path-datacentre', 'res-capacity-planning', 4),
  ('path-datacentre', 'res-networking-crash', 5);

INSERT INTO pathway_related (pathway_id, related_pathway_id) VALUES
  ('path-linux-beginner', 'path-linux-sysadmin'),
  ('path-linux-beginner', 'path-networking'),
  ('path-linux-beginner', 'path-devops'),
  ('path-linux-sysadmin', 'path-linux-beginner'),
  ('path-linux-sysadmin', 'path-networking'),
  ('path-linux-sysadmin', 'path-security'),
  ('path-linux-sysadmin', 'path-devops'),
  ('path-linux-sysadmin', 'path-datacentre'),
  ('path-devops', 'path-linux-beginner'),
  ('path-devops', 'path-linux-sysadmin'),
  ('path-devops', 'path-cloud'),
  ('path-devops', 'path-containers'),
  ('path-networking', 'path-linux-beginner'),
  ('path-networking', 'path-linux-sysadmin'),
  ('path-networking', 'path-security'),
  ('path-networking', 'path-cloud'),
  ('path-networking', 'path-datacentre'),
  ('path-security', 'path-linux-sysadmin'),
  ('path-security', 'path-networking'),
  ('path-security', 'path-cloud'),
  ('path-security', 'path-containers'),
  ('path-cloud', 'path-devops'),
  ('path-cloud', 'path-networking'),
  ('path-cloud', 'path-security'),
  ('path-cloud', 'path-containers'),
  ('path-cloud', 'path-datacentre'),
  ('path-containers', 'path-devops'),
  ('path-containers', 'path-cloud'),
  ('path-containers', 'path-security'),
  ('path-datacentre', 'path-linux-sysadmin'),
  ('path-datacentre', 'path-networking'),
  ('path-datacentre', 'path-cloud'),
  ('path-datacentre', 'path-containers');

-- Categories
INSERT INTO categories (id, slug, name, description, sort_order, published) VALUES
  ('cat-linux-fundamentals', 'linux-fundamentals', 'Linux Fundamentals', 'Core Linux literacy and terminal fluency.', 1, 1),
  ('cat-infrastructure', 'infrastructure', 'Infrastructure', 'Operate and maintain reliable systems.', 2, 1),
  ('cat-devops', 'devops', 'DevOps', 'Delivery, automation, and platform practices.', 3, 1),
  ('cat-cloud', 'cloud', 'Cloud', 'Cloud platforms and infrastructure as code.', 4, 1),
  ('cat-security', 'security', 'Security', 'Hardening, access control, and safer operations.', 5, 1),
  ('cat-networking', 'networking', 'Networking', 'Connectivity, DNS, and troubleshooting.', 6, 1),
  ('cat-containers', 'containers', 'Containers', 'Containers, images, and orchestration basics.', 7, 1),
  ('cat-data-centres', 'data-centres', 'Data Centres', 'Facilities-aware infrastructure thinking.', 8, 1);

INSERT INTO pathway_categories (pathway_id, category_id) VALUES
  ('path-linux-beginner', 'cat-linux-fundamentals'),
  ('path-linux-sysadmin', 'cat-infrastructure'),
  ('path-linux-sysadmin', 'cat-security'),
  ('path-linux-sysadmin', 'cat-networking'),
  ('path-devops', 'cat-devops'),
  ('path-devops', 'cat-cloud'),
  ('path-devops', 'cat-containers'),
  ('path-networking', 'cat-networking'),
  ('path-networking', 'cat-infrastructure'),
  ('path-security', 'cat-security'),
  ('path-security', 'cat-infrastructure'),
  ('path-cloud', 'cat-cloud'),
  ('path-cloud', 'cat-infrastructure'),
  ('path-containers', 'cat-containers'),
  ('path-containers', 'cat-devops'),
  ('path-datacentre', 'cat-data-centres'),
  ('path-datacentre', 'cat-infrastructure');

INSERT INTO homepage_featured_pathways (pathway_id, position) VALUES
  ('path-linux-beginner', 1),
  ('path-security', 2),
  ('path-cloud', 3),
  ('path-networking', 4),
  ('path-devops', 5);

INSERT INTO homepage_featured_projects (project_id, position) VALUES
  ('proj-security-audit', 1),
  ('proj-vpc-terraform', 2),
  ('proj-secret-rotate', 3),
  ('proj-cloud-budget', 4),
  ('proj-homelab', 5);

-- Seed view counts so popular ranking has a clear order before live traffic.
UPDATE pathways SET view_count = 87 WHERE id = 'path-linux-beginner';
UPDATE pathways SET view_count = 64 WHERE id = 'path-devops';
UPDATE pathways SET view_count = 51 WHERE id = 'path-linux-sysadmin';
UPDATE pathways SET view_count = 45 WHERE id = 'path-cloud';
UPDATE pathways SET view_count = 38 WHERE id = 'path-containers';
UPDATE pathways SET view_count = 32 WHERE id = 'path-networking';
UPDATE pathways SET view_count = 27 WHERE id = 'path-security';
UPDATE pathways SET view_count = 14 WHERE id = 'path-datacentre';

INSERT INTO site_settings (key, value) VALUES
  ('hero_brand', 'LinuxDive'),
  ('hero_headline', 'Roadmaps for Linux and infrastructure careers.'),
  ('hero_subcopy', 'Know what to learn next, why it matters, what to build, and where that path can take you—without another course catalog.'),
  ('hero_primary_cta_label', 'Find your pathway'),
  ('hero_primary_cta_href', '/onboarding'),
  ('hero_secondary_cta_label', 'Browse pathways'),
  ('hero_secondary_cta_href', '#featured'),
  ('why_title', 'Why LinuxDive?'),
  ('why_body', 'LinuxDive is a pathway platform, not a course library or docs site. Every roadmap is curated, ordered, and editable—so you always know the next skill, the project that proves it, and the resources worth your time.'),
  ('getting_started_title', 'Where should I begin?'),
  ('getting_started_body', 'Answer a few short questions about your experience and interests. LinuxDive recommends pathways from the published catalog—never invents a curriculum.'),
  ('getting_started_cta_label', 'Open pathway finder'),
  ('getting_started_cta_href', '/onboarding'),
  ('featured_projects_title', 'Featured projects'),
  ('featured_projects_body', 'Hands-on work that proves pathway skills. Each project links back to the roadmaps that use it.'),
  ('footer_tagline', 'Roadmaps for Linux and infrastructure careers.'),
  ('footer_closing', 'Built to help you learn what comes next.'),
  ('header_nav', '[{"label":"Home","href":"/"},{"label":"Pathways","href":"/#featured"},{"label":"Categories","href":"/#categories"},{"label":"Projects","href":"/#projects"},{"label":"Assist","href":"/assist"},{"label":"Find pathway","href":"/onboarding","emphasis":true}]');

INSERT INTO footer_links (id, column_key, label, href, position) VALUES
  ('footer-explore-1', 'explore', 'Home', '/', 1),
  ('footer-explore-2', 'explore', 'Pathways', '/#featured', 2),
  ('footer-explore-3', 'explore', 'Categories', '/#categories', 3),
  ('footer-explore-4', 'explore', 'Projects', '/#projects', 4),
  ('footer-explore-5', 'explore', 'Pathway finder', '/onboarding', 5),
  ('footer-explore-6', 'explore', 'Assist', '/assist', 6),
  ('footer-learn-1', 'learn', 'Linux Beginner', '/pathways/linux-beginner', 1),
  ('footer-learn-2', 'learn', 'DevOps Engineer', '/pathways/devops-engineer', 2),
  ('footer-learn-3', 'learn', 'Networking for Infrastructure', '/pathways/networking-for-infrastructure', 3),
  ('footer-learn-4', 'learn', 'Linux Security', '/pathways/linux-security', 4),
  ('footer-learn-5', 'learn', 'Cloud Infrastructure', '/pathways/cloud-infrastructure', 5),
  ('footer-about-1', 'about', 'About LinuxDive', '/#why', 1),
  ('footer-about-2', 'about', 'Getting started', '/#getting-started', 2);
