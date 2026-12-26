# Vérification des faits de la Library, 26 décembre 2026

Relecture faite par des agents IA, pas par un humain. Ce document liste les constats tels qu’ils ont été rendus. Les corrections ont ensuite été faites en anglais et en français, parfois avec une autre formulation que celle proposée ici.

- Périmètre : les 43 pages de `/library/` (dont cinq pas encore publiées ce jour-là : algorithms, mathematics, theoretical-cs, formal-methods, research-methodology), version anglaise lue en entier. L’ancienne Library (`content/`), dépubliée, est exclue.
- Seule une partie des affirmations a été vérifiée sur le web : les douteuses, plus un échantillon des autres. Une page sans constat n’est donc pas garantie exacte.
- Version française : seuls les nombres ont été comparés à l’anglais. Chaque correction a été reportée en français.
- « Extrait seulement » : la source n’a été lue que dans un résultat de recherche. Une partie a été rouverte avant correction.

186 constats sur 31 pages : 33 faux, 71 périmés, 21 trompeurs, 59 imprécis, 2 non vérifiés. Gravité : 1 élevée, 78 moyennes, 107 faibles. Douze pages sans constat : making-of, mathematics, theoretical-cs, formal-methods, accueil de la Library, tpm, wifi, display, camera, audio, mouse, usb.


## library/hardware

### J19 · périmé · gravité moyenne

- **Texte :** on the order of hundreds of TFLOPS at low precision, with HBM memory
- **Problème :** Off by about ten times for current chips: H100, B200 and TPU v7 all deliver thousands of TFLOPS at 8 bits.
- **Correction proposée :** on the order of thousands of TFLOPS (a few petaFLOPS) at 8 bits, with HBM memory
- **Preuve :** <https://www.nvidia.com/en-us/data-center/h100/> : FP8 Tensor Core * 3,958 teraFLOPS (with sparsity) ; <https://blog.google/products/google-cloud/ironwood-tpu-age-of-inference/> : snippet: peak compute of 4,614 TFLOPs per chip
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.npu.numbers.2.v`

### J20 · périmé · gravité moyenne

- **Texte :** HBM uses an extremely wide bus (1024 bits per stack)
- **Problème :** True through HBM3E. HBM4 (JEDEC, April 2025), used on 2026 accelerators, doubles it to 2048 bits.
- **Correction proposée :** HBM uses an extremely wide bus (1024 bits per stack, 2048 with HBM4)
- **Preuve :** <https://www.tomshardware.com/pc-components/ram/jedec-finalizes-hbm4-memory-standard-with-major-bandwidth-and-efficiency-upgrades> : up to 8 Gb/s across a 2048-bit interface, delivering a total bandwidth of up to 2 TB/s ; <https://servethehome.com/nvidia-updates-rubin-gpu-specs-as-first-production-hardware-arrives> : 288GB HBM4 (8x36GB) ... 19.2TB/sec (8x2048@9.375Gbps)
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.hbm.what.1`

### J22 · périmé · gravité moyenne

- **Texte :** ≈ 3 to 8 TB/s on recent datacenter GPUs
- **Problème :** NVIDIA's Rubin, shipping in 2026, is specified at about 19 to 22 TB/s.
- **Correction proposée :** ≈ 3 to 8 TB/s on HBM3/HBM3E datacenter GPUs, ≈ 20 TB/s with HBM4
- **Preuve :** <https://servethehome.com/nvidia-updates-rubin-gpu-specs-as-first-production-hardware-arrives> : 288GB HBM4 (8x36GB) ... 19.2TB/sec (8x2048@9.375Gbps)
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.hbm.numbers.1.v`

### J26 · périmé · gravité moyenne

- **Texte :** up to ≈ 4 to 8 at peak on the widest cores
- **Problème :** Apple's M4 and Arm's Cortex-X925 are 10 wide; the CPU anatomy page of the same site says 8 to 10 for Apple.
- **Correction proposée :** up to ≈ 8 to 10 at peak on the widest cores, often much less on average
- **Preuve :** <https://jia.je/cpu/comparison.html> : ROB 224 288 320 384 768 ... Decode width 5 5 6 10 10, Rename width 8 8 8 10 10 (Arm cores) ; <https://forums.anandtech.com/threads/apple-silicon-soc-thread.2587205/post-41214696> : snippet of search summary: community summaries of the M4 review give a 10-wide decode
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.cpu-core.numbers.2.v`

### J37 · trompeur · gravité moyenne

- **Texte :** in the Uptime Institute classification
- **Problème :** Uptime withdrew these percentages: since 2009 its Tier Standard assigns no availability figure to the Tiers. The numbers survive only in third-party material.
- **Correction proposée :** often associated with the Uptime Institute's Tiers, which have not officially set a figure since 2009
- **Preuve :** <https://journal.uptimeinstitute.com/explaining-uptime-institutes-tier-classification-system/> : In 2009, Uptime Institute removed all references to 'expected downtime per year' when using the Tier Standard. The current Tier Standard of Topology does not assign availability predictions to Tier levels.
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.datacenter.numbers.3.v`

### J38 · périmé · gravité moyenne

- **Texte :** to about a hundred euros
- **Problème :** Memory shortages pushed the Raspberry Pi 5 16 GB to 385 dollars in November 2026.
- **Correction proposée :** to several hundred euros for a Raspberry Pi 5 with 16 GB of RAM (late 2026 prices)
- **Preuve :** <https://phoronix.com/news/Raspberry-Pi-5-16GB-385> : The Raspberry Pi 5 16GB is increasing in price by $80, now to a price of $385 USD
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.dev-boards.numbers.3.v`

### J21 · périmé · gravité faible

- **Texte :** ≈ 1 TB/s and more (HBM3E)
- **Problème :** HBM4 reaches 2 TB/s per stack and is in 2026 accelerators.
- **Correction proposée :** ≈ 1 TB/s and more (HBM3E), ≈ 2 TB/s (HBM4)
- **Preuve :** <https://www.tomshardware.com/pc-components/ram/jedec-finalizes-hbm4-memory-standard-with-major-bandwidth-and-efficiency-upgrades> : up to 8 Gb/s across a 2048-bit interface, delivering a total bandwidth of up to 2 TB/s ; <https://servethehome.com/nvidia-updates-rubin-gpu-specs-as-first-production-hardware-arrives> : 288GB HBM4 (8x36GB) ... 19.2TB/sec (8x2048@9.375Gbps)
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.hbm.numbers.0.v`

### J23 · périmé · gravité faible

- **Texte :** 1024 bits per stack (versus 64 for a DDR channel)
- **Problème :** HBM4 is 2048 bits per stack.
- **Correction proposée :** 1024 bits per stack, 2048 with HBM4 (versus 64 for a DDR channel)
- **Preuve :** <https://www.tomshardware.com/pc-components/ram/jedec-finalizes-hbm4-memory-standard-with-major-bandwidth-and-efficiency-upgrades> : up to 8 Gb/s across a 2048-bit interface, delivering a total bandwidth of up to 2 TB/s
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.hbm.numbers.3.v`

### J24 · périmé · gravité faible

- **Texte :** 1024-bit bus per stack
- **Problème :** HBM4 is 2048 bits per stack.
- **Correction proposée :** 1024-bit bus per stack (2048-bit with HBM4)
- **Preuve :** <https://www.tomshardware.com/pc-components/ram/jedec-finalizes-hbm4-memory-standard-with-major-bandwidth-and-efficiency-upgrades> : up to 8 Gb/s across a 2048-bit interface, delivering a total bandwidth of up to 2 TB/s
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.hbm.inside.4`

### J25 · périmé · gravité faible

- **Texte :** ≈ several hundred GB/s to about 1 TB/s for consumer cards
- **Problème :** The GeForce RTX 5090 (2025) reaches 1.79 TB/s.
- **Correction proposée :** ≈ several hundred GB/s to about 1.8 TB/s for consumer cards
- **Preuve :** <https://www.tomshardware.com/pc-components/gpus/nvidia-geforce-rtx-5090-review> : Bandwidth (GB/s) 1792 1008 936 616
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.gpu.numbers.1.v`

### J27 · trompeur · gravité faible

- **Texte :** loading or storing data in memory is a separate instruction
- **Problème :** True of ARM64 and RISC-V, not of x86-64, where one instruction can load and compute. The CPU page is built on such an instruction, add rax, [rbx+8].
- **Correction proposée :** on ARM or RISC-V, loading or storing data in memory is a separate instruction (x86 can combine the two)
- **Preuve :** contradiction within the site: library_hardware_cpu line 551 'many of them can read memory and compute at once' and line 553 'a single 4-byte x86-64 instruction that reads memory and then adds'
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.cpu-core.what.0`

### J28 · trompeur · gravité faible

- **Texte :** with its own fast memory (GDDR, or HBM on datacenter models) and its own power supply
- **Problème :** A graphics card has its own voltage regulators, but takes its power from the computer's PSU, as line 908 of the page says.
- **Correction proposée :** with its own fast memory (GDDR, or HBM on datacenter models) and its own voltage regulators
- **Preuve :** contradiction within the page: line 908 lists the PSU's '8-pin connectors for the processor (EPS) and the graphics card'
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.gpu.what.1`

### J29 · trompeur · gravité faible

- **Texte :** while computation in the server and AES encryption take only microseconds
- **Problème :** The walkthrough itself gives 'a few milliseconds' for server processing (step 22) and up to a few hundred milliseconds for the browser's work (step 28), which can exceed the network time.
- **Correction proposée :** while AES encryption takes only microseconds and simple server work often a few milliseconds at most; on heavy pages, the browser's own work can cost as much as the network
- **Preuve :** internal: line 67 'a few microseconds to a few milliseconds', line 86 'a few milliseconds to a few hundred milliseconds'
- **Où :** `src/hardware/data.{en,fr}.json` → `journey.takeaways.2`

### J30 · périmé · gravité faible · extrait seulement

- **Texte :** on the order of several billion to a few tens of billions
- **Problème :** Large server processors are far above: AMD's EPYC Turin has 150 billion.
- **Correction proposée :** from several billion on a PC to over 100 billion on the largest server processors
- **Preuve :** <https://www.amd.com/content/dam/amd/en/documents/corporate/events/advancing-ai-2024-distribution-deck.pdf> : snippet: 150 billion transistors; Up to 192 cores 384 threads
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.cpu.numbers.3.v`

### J31 · périmé · gravité faible

- **Texte :** Intel Xeon (8 DDR5 channels)
- **Problème :** The Xeon 6900P has 12 channels; the 6700P has 8.
- **Correction proposée :** Intel Xeon (8 or 12 DDR5 channels)
- **Preuve :** <https://www.servethehome.com/welcome-back-intel-xeon-6900p-reasserts-intel-server-leadership/4/> : Intel also has 12-channel memory with P-cores MCR DIMM support
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.memory-controller.examples.1`

### J32 · périmé · gravité faible · extrait seulement

- **Texte :** ≈ 20 to 30 TB for recent datacenter models
- **Problème :** Seagate has shipped 44 TB drives to hyperscalers since March 2026.
- **Correction proposée :** ≈ 20 to 44 TB for recent datacenter models
- **Preuve :** <https://www.seagate.com/stories/articles/seagate-delivers-industrys-highest-capacity-hard-drives-with-next-generation-mozaic-4/> : snippet: supporting capacities up to 44TB are now shipping in volume to two leading hyperscale cloud providers
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.hdd.numbers.4.v`

### J33 · périmé · gravité faible

- **Texte :** ≈ 12.8 to 51.2 Tb/s of total capacity in recent generations
- **Problème :** Broadcom's Tomahawk 6 doubled this to 102.4 Tb/s and ships in volume.
- **Correction proposée :** ≈ 12.8 to 102.4 Tb/s of total capacity in recent generations
- **Preuve :** <https://www.broadcom.com/company/news/product-releases/64031> : Broadcom Now Shipping World's First 102.4 Tbps Switch in Production Volume
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.switch.numbers.1.v`

### J34 · périmé · gravité faible

- **Texte :** up to 400 Gb/s at the high end
- **Problème :** 800 Gb/s cards such as ConnectX-8 exist.
- **Correction proposée :** up to 800 Gb/s at the high end
- **Preuve :** <https://docs.nvidia.com/networking/display/connectx8supernic/introduction> : ConnectX-8 Socket Direct, which enables 800Gb/s or 400Gb/s connectivity
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.nic.numbers.1.v`

### J35 · périmé · gravité faible

- **Texte :** AWS EC2 F1 instances
- **Problème :** F1 reached end of life in December 2025; F2 replaced it.
- **Correction proposée :** AWS EC2 F2 instances
- **Preuve :** <https://repost.aws/questions/QU1hNwhenmSse2Np7UrQzN3A/instance-type-f1-2xlarge-is-not-supported-in-your-requested-availability-zone> : The F1 platform is going end-of-life on December 31st, 2025 and we are actively guiding customers in their transition to the F2 platform
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.fpga.examples.4`

### J36 · périmé · gravité faible · extrait seulement

- **Texte :** Intel/Altera Cyclone, Stratix, Agilex
- **Problème :** Silver Lake bought 51% of Altera in September 2025; Intel keeps 49%.
- **Correction proposée :** Altera (formerly part of Intel) Cyclone, Stratix, Agilex
- **Preuve :** <https://www.businesswire.com/news/home/20250915168341/en> : snippet of search summary: Altera closes Silver Lake investment; Intel will retain a 49% stake in Altera
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.fpga.examples.1`

### J39 · périmé · gravité faible

- **Texte :** ≈ 200,000 IPv6
- **Problème :** The IPv6 table held about 246,000 entries in June 2026.
- **Correction proposée :** ≈ 250,000 IPv6
- **Preuve :** <https://thyme.apnic.net/ipv6/au/2026/06/01/mail-global> : BGP routing table entries examined: 245728
- **Où :** `src/hardware/data.{en,fr}.json` → `cards.router.numbers.0.v`

## library/system-architecture

### A1 · faux · gravité moyenne

- **Texte :** a few tens of GB per year, which fits in a single database
- **Problème :** 100 million links per month is 1.2 billion per year; at a few hundred bytes each that is hundreds of GB per year. A few tens of GB is the monthly figure. The page's own estimate elsewhere (500 bytes per link) gives 600 GB per year here.
- **Correction proposée :** a few hundred GB per year, which still fits in a single database
- **Preuve :** computed: 100e6 x 12 x 300 B = 360 GB/year; x 500 B = 600 GB/year; 100e6 x 300 B = 30 GB/month
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.url-shortener.what.1`

### A2 · périmé · gravité moyenne

- **Texte :** on Lambda, 15 minutes max per execution
- **Problème :** AWS now documents a 30-minute maximum for standard functions; 15 minutes was the earlier limit.
- **Correction proposée :** on Lambda, 30 minutes max per execution for standard functions
- **Preuve :** <https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html> : you can adjust this in increments of 1 second up to a maximum value of 1,800 seconds (30 minutes) ; <https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html> : Function timeout 1,800 seconds (30 minutes). For functions using AWS Lambda Managed Instances, asynchronous invocations and event source mapping invocations [...] support a maximum allowed value of 5,400 seconds (90 minutes).
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.serverless.avoid`

### A3 · périmé · gravité moyenne

- **Texte :** Maximum Lambda execution time: 15 minutes
- **Problème :** Same limit as line 1435: the documented maximum is now 30 minutes.
- **Correction proposée :** Maximum Lambda execution time: 30 minutes for standard functions
- **Preuve :** <https://docs.aws.amazon.com/lambda/latest/dg/configuration-timeout.html> : you can adjust this in increments of 1 second up to a maximum value of 1,800 seconds (30 minutes) ; <https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html> : Function timeout 1,800 seconds (30 minutes). For functions using AWS Lambda Managed Instances, asynchronous invocations and event source mapping invocations [...] support a maximum allowed value of 5,400 seconds (90 minutes).
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.serverless.numbers.1.v`

### A4 · faux · gravité moyenne

- **Texte :** jobId: `thumb:${imageKey}`
- **Problème :** BullMQ rejects a custom job ID containing a colon (except the legacy three-part form), so this add() throws instead of queuing the job.
- **Correction proposée :** jobId: `thumb-${imageKey}`
- **Preuve :** <https://docs.bullmq.io/guide/jobs/job-ids> : Custom job ids must not contain the : separator ; <https://raw.githubusercontent.com/taskforcesh/bullmq/master/src/classes/job.ts> : if (this.opts?.jobId.includes(':') && this.opts?.jobId?.split(':').length !== 3) throw new Error('Custom Id cannot contain :')
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.workers.code.text`

### A5 · faux · gravité moyenne

- **Texte :** -- ALL: all 3 replicas must respond.
- **Problème :** The keyspace has 3 replicas in each of two datacenters. ALL waits for every replica in the cluster, so 6 here, not 3.
- **Correction proposée :** -- ALL: all 6 replicas (both datacenters) must respond.
- **Preuve :** <https://docs.datastax.com/en/cassandra-oss/3.x/cassandra/dml/dmlConfigConsistency.html> : ALL: A write must be written to the commit log and memtable on all replica nodes in the cluster for that partition. / Returns the record after all replicas have responded. ; computed: RF eu 3 + us 3 = 6 replicas
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.cap-pacelc.code.text`

### A6 · trompeur · gravité moyenne

- **Texte :** # Regularly check that backups are readable pgbackrest --stanza=main check
- **Problème :** check validates the archiving and backup configuration; it does not read existing backups. The verify command examines the repository contents. A reader could believe the backups are tested when they are not.
- **Correction proposée :** # Regularly verify the contents of the backup repository pgbackrest --stanza=main verify
- **Preuve :** <https://pgbackrest.org/command.html> : The check command validates that pgBackRest and the archive_command setting are configured correctly for archiving and backups for the specified stanza. ; <https://pgbackrest.org/user-guide.html> : verify: verify contents of a repository
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.disaster-recovery.code.text`

### A7 · trompeur · gravité moyenne

- **Texte :** 10 MB is enough for about 160,000 IP addresses
- **Problème :** 16,000 states per MB assumes 64-byte states, which only applies to 32-bit platforms. On a 64-bit server states take 128 bytes, so 10 MB holds about 80,000.
- **Correction proposée :** on a 64-bit server that is about 8,000 (128-byte states), so 10 MB is enough for about 80,000 IP addresses
- **Preuve :** <https://nginx.org/en/docs/http/ngx_http_limit_req_module.html> : The stored state always occupies 64 bytes on 32-bit platforms and 128 bytes on 64-bit platforms. One megabyte zone can keep about 16 thousand 64-byte states or about 8 thousand 128-byte states.
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.rate-limiting.numbers.1.v`

### A8 · faux · gravité faible

- **Texte :** this is the first of the "fallacies of distributed computing"
- **Problème :** In the original list the first fallacy is that the network is reliable; 'latency is zero' is the second.
- **Correction proposée :** this is the second of the "fallacies of distributed computing"
- **Preuve :** <https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing> : The originally listed fallacies are: The network is reliable; Latency is zero; Bandwidth is infinite; ...
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.latency-numbers.myth`

### A9 · imprécis · gravité faible

- **Texte :** RAM ≈ 1,000 × faster than a local network round trip
- **Problème :** The table just above gives 100 ns for RAM and 500 us for a datacenter round trip, a ratio of 5,000.
- **Correction proposée :** RAM ≈ 5,000 × faster than a local network round trip
- **Preuve :** computed: 500e-6 / 100e-9 = 5,000
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.latency-numbers.code.text`

### A10 · imprécis · gravité faible

- **Texte :** Read 1 MB sequentially from RAM .......... ~a few µs to ~10 µs
- **Problème :** That implies 100 GB/s or more, which is an all-cores figure. One thread reads about 30 GiB/s, so about 30 us.
- **Correction proposée :** Read 1 MB sequentially from RAM .......... ~a few tens of µs
- **Preuve :** <https://raw.githubusercontent.com/sirupsen/napkin-math/master/README.md> : Memory Sequential Read (64 B), 1 thread: 30 GiB/s; all cores: 200 GiB/s ; computed: 1 MB / 30 GiB/s = 31 us
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.latency-numbers.code.text`

### A11 · imprécis · gravité faible

- **Texte :** HTTP semantics (methods, status codes, caching) are now defined by RFC 9110 (2022)
- **Problème :** RFC 9110 covers semantics; caching is specified separately in RFC 9111, which the page itself cites in its CDN card.
- **Correction proposée :** HTTP semantics (methods, status codes) are now defined by RFC 9110, and caching by RFC 9111 (2022)
- **Preuve :** <https://www.rfc-editor.org/rfc/rfc9110.txt> : This revision of HTTP separates the definition of semantics (this document) and caching ([CACHING])
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.rest.numbers.1.v`

### A12 · périmé · gravité faible

- **Texte :** listen 443 ssl http2;
- **Problème :** The http2 parameter of listen is deprecated in favour of the separate http2 directive.
- **Correction proposée :** listen 443 ssl; http2 on;
- **Preuve :** <https://nginx.org/en/docs/http/ngx_http_core_module.html> : The http2 parameter (1.9.5) configures the port to accept HTTP/2 connections. [...] The parameter is deprecated
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.reverse-proxy.code.text`

### A13 · périmé · gravité faible

- **Texte :** several hundred vCPUs and several terabytes of RAM
- **Problème :** The largest EC2 instances now reach 1,920 vCPUs and 32 TiB.
- **Correction proposée :** nearly 2,000 vCPUs and about 30 terabytes of RAM
- **Preuve :** <https://aws.amazon.com/ec2/instance-types/u7i/> : Amazon EC2 U7i instances deliver up to 1920 vCPUs and support up to 32TiB of memory
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.vertical-horizontal.numbers.0.v`

### A14 · périmé · gravité faible

- **Texte :** in active-active mode, with "last writer wins" resolution
- **Problème :** That describes the default eventual-consistency mode only; global tables now also offer multi-Region strong consistency.
- **Correction proposée :** in active-active mode, with "last writer wins" resolution by default (a strongly consistent mode also exists)
- **Preuve :** <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html> : Global tables support two consistency modes: multi-Region eventual consistency (MREC) and multi-Region strong consistency (MRSC). [...] defaults to MREC
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.multi-region.examples.0`

### A15 · périmé · gravité faible · extrait seulement

- **Texte :** Kafka, EventStoreDB
- **Problème :** EventStoreDB has been called KurrentDB since version 25.0.
- **Correction proposée :** Kafka, KurrentDB (formerly EventStoreDB)
- **Preuve :** <https://docs.kurrent.io/server/v25.0/quick-start/whatsnew> : snippet: as part of this rebrand, EventStoreDB has been renamed to KurrentDB, with the first release of KurrentDB being version 25.0
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.cqrs-es.what.1` ; `src/sysarch/data.{en,fr}.json` → `cards.cqrs-es.numbers.1.v`

### A16 · périmé · gravité faible · extrait seulement

- **Texte :** Apache Kafka, EventStoreDB
- **Problème :** Same rename as line 1474.
- **Correction proposée :** Apache Kafka, KurrentDB (formerly EventStoreDB)
- **Preuve :** <https://docs.kurrent.io/server/v25.0/quick-start/whatsnew> : snippet: as part of this rebrand, EventStoreDB has been renamed to KurrentDB, with the first release of KurrentDB being version 25.0
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.cqrs-es.numbers.1.v`

### A17 · trompeur · gravité faible

- **Texte :** PRIMARY KEY ((customer_id), created_at)
- **Problème :** order_id is not in the key, so two orders by one customer with the same timestamp are the same row: the second INSERT silently overwrites the first.
- **Correction proposée :** PRIMARY KEY ((customer_id), created_at, order_id)
- **Preuve :** <https://cassandra.apache.org/doc/latest/cassandra/developing/cql/dml.html> : Unlike in SQL, INSERT does not check the prior existence of the row by default. The row is created if none existed before, and updated otherwise.
- **Où :** `src/sysarch/data.{en,fr}.json` → `cards.sql-vs-nosql.code.text`

### A18 · imprécis · gravité faible

- **Texte :** // let one trial request through
- **Problème :** The code does not limit the trial: once the state is half-open, every concurrent call passes too.
- **Correction proposée :** // half-open: trial requests go through (a real breaker limits how many)
- **Preuve :** computed: ran the class logic in Node with 50 concurrent calls after the cooldown; 50 reached the service

## library/hardware/cpu

### J1 · faux · gravité moyenne

- **Texte :** Eight prices at once, and two threads per core
- **Problème :** The running example uses 8-byte prices (line 31 'reads 8 bytes', line 814 '4 KB, or 512 prices', line 840 'advance by 8 bytes'). A 256-bit register holds 4 such values, not 8.
- **Correction proposée :** Four prices at once, and two threads per core
- **Preuve :** computed: 256/64 = 4; 4096/512 = 8 bytes per price. Line 666 of the same page says '8 32-bit numbers or 4 64-bit numbers'
- **Où :** `src/cpu/data.{en,fr}.json` → `journey.steps.c19.title`

### J2 · faux · gravité moyenne

- **Texte :** the compiler could have added eight prices at once in a 256-bit register
- **Problème :** Same contradiction: with the 64-bit prices of add rax, [rbx+8], AVX2 adds four at once; eight would need 32-bit values.
- **Correction proposée :** the compiler could have added four 64-bit prices at once in a 256-bit register
- **Preuve :** computed: 256/64 = 4; line 666 of the page itself gives 4 64-bit numbers per 256-bit register
- **Où :** `src/cpu/data.{en,fr}.json` → `journey.steps.c19.body`

### J5 · faux · gravité moyenne

- **Texte :** frequency has plateaued around 5 to 6 GHz since the mid-2000s
- **Problème :** In the mid-2000s the ceiling was 3.8 GHz (Pentium 4). A stock 6 GHz part only came with the Core i9-13900KS. Growth slowed sharply in the mid-2000s; the 5 to 6 GHz level is recent.
- **Correction proposée :** frequency has grown very slowly since the mid-2000s (from about 4 GHz to 5 or 6 GHz today)
- **Preuve :** <https://en.wikipedia.org/wiki/Pentium_4> : the clock speed of processors using the NetBurst microarchitecture reached a maximum of 3.8 GHz ; <https://www.xda-developers.com/intel-breaks-6ghz-barrier-with-new-core-i9-13900ks/> : snippet: Intel was able to hit 6GHz on the 13900KS
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.process-node.myth`

### J6 · faux · gravité moyenne

- **Texte :** Intel Pentium Pro (1995): first x86 with renaming and out-of-order execution
- **Problème :** NexGen's Nx586 (1994) already had both. The Pentium Pro was Intel's first.
- **Correction proposée :** Intel Pentium Pro (1995): Intel's first x86 with renaming and out-of-order execution (NexGen's Nx586 did it in 1994)
- **Preuve :** <https://en.wikipedia.org/wiki/Out-of-order_execution> : In the fall of 1994 NexGen and IBM with Motorola brought the renaming of general-purpose registers to single-chip CPUs. NexGen's Nx586 was the first x86 processor capable of out-of-order execution ; <https://www.cecs.uci.edu/~papers/mpr/MPR/ARTICLES/081102.pdf> : snippet of search summary: 1994 Microprocessor Report article says the Nx586 uses register renaming
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.rename.examples.1`

### J7 · faux · gravité moyenne

- **Texte :** first x86: Pentium Pro (1995), 40-µop window
- **Problème :** Same error: the first out-of-order x86 was the NexGen Nx586 (1994).
- **Correction proposée :** first Intel x86: Pentium Pro (1995), 40-µop window
- **Preuve :** <https://en.wikipedia.org/wiki/Out-of-order_execution> : NexGen's Nx586 was the first x86 processor capable of out-of-order execution and featured a reordering distance of up to 14 micro-operations
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.out-of-order.numbers.2.v`

### J8 · faux · gravité moyenne

- **Texte :** Intel Pentium Pro (1995): first out-of-order x86
- **Problème :** Same error: the first out-of-order x86 was the NexGen Nx586 (1994).
- **Correction proposée :** Intel Pentium Pro (1995): Intel's first out-of-order x86
- **Preuve :** <https://en.wikipedia.org/wiki/Out-of-order_execution> : NexGen's Nx586 was the first x86 processor capable of out-of-order execution
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.out-of-order.examples.0`

### J9 · faux · gravité moyenne

- **Texte :** two clusters of 4 decoders, each on one thread or one branch path
- **Problème :** On Zen 5 a single thread uses only one of the two clusters; the second serves the other SMT thread. Splitting one thread by branch path is what Intel's E-cores do.
- **Correction proposée :** two clusters of 4 decoders, one per thread (a single thread uses only one of them)
- **Preuve :** <https://old.chipsandcheese.com/2024/09/15/discussing-amds-zen-5-at-hot-chips-2024/> : The core only uses one of its decode clusters when running a single thread, regardless of whether the sibling thread is idle or SMT is turned off (end of sentence from the search result)
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.decoder.examples.1`

### J3 · trompeur · gravité faible

- **Texte :** the loop would have loaded and added eight 32-bit prices at once in a 256-bit register
- **Problème :** Correct for 32-bit values, but the prices of this example are 64-bit (8-byte load, 8-byte stride, 512 per 4 KB page), so vectorising this loop gives four per instruction.
- **Correction proposée :** the loop would have loaded and added four 64-bit prices at once in a 256-bit register (eight if they were 32-bit)
- **Preuve :** computed: 256/64 = 4; lines 814 and 840 of the page use 8-byte prices
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.vector-unit.focus`

### J4 · trompeur · gravité faible

- **Texte :** Compiled on the fly, this line becomes a few x86-64 instructions, including add rax, [rbx+8]
- **Problème :** A JavaScript Number is a 64-bit float. Engines keep small integers specially, but otherwise add doubles in a vector register. A plain 64-bit integer add is a teaching simplification that the page does not announce.
- **Correction proposée :** Compiled on the fly, and simplified here to 64-bit integers (JavaScript numbers are normally floating-point), this line becomes a few x86-64 instructions, including add rax, [rbx+8]
- **Preuve :** <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number> : The JavaScript Number type is a double-precision 64-bit binary format IEEE 754 value ; <https://v8.dev/blog/elements-kinds> : Small integers, also known as Smi. Doubles, for floating-point numbers and integers that cannot be represented as a Smi.
- **Où :** `src/cpu/data.{en,fr}.json` → `journey.scenario`

### J10 · trompeur · gravité faible

- **Texte :** on Zen 5 two decode clusters working on two different blocks
- **Problème :** Suggests that one program gets 8-wide decode. A single thread uses one 4-wide cluster on Zen 5.
- **Correction proposée :** on Zen 5 two decode clusters, one for each of the core's two threads
- **Preuve :** <https://old.chipsandcheese.com/2024/09/15/discussing-amds-zen-5-at-hot-chips-2024/> : The core only uses one of its decode clusters when running a single thread
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.decoder.what.1`

### J11 · imprécis · gravité faible

- **Texte :** ≈ 4 to 8 instructions per cycle on x86
- **Problème :** Intel's Skymont E-core, named elsewhere on the page, decodes nine per cycle (3 clusters of 3).
- **Correction proposée :** ≈ 4 to 9 instructions per cycle on x86
- **Preuve :** <https://chipsandcheese.com/p/skymont-intels-e-cores-reach-for-the-sky> : capable of decoding a total of nine instructions per cycle
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.decoder.numbers.0.v`

### J12 · périmé · gravité faible

- **Texte :** over 90 billion for the largest (Apple M3 Max)
- **Problème :** The M3 Ultra (2025) has 184 billion transistors.
- **Correction proposée :** 92 billion for the Apple M3 Max, 184 billion for the two-die M3 Ultra
- **Preuve :** <https://www.apple.com/newsroom/2025/03/apple-reveals-m3-ultra-taking-apple-silicon-to-a-new-extreme/> : UltraFusion brings together a total of 184 billion transistors ; <https://www.apple.com/newsroom/2023/10/apple-unveils-m3-m3-pro-and-m3-max-the-most-advanced-chips-for-a-personal-computer/> : M3 Max pushes the transistor count up to 92 billion
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.transistor.numbers.2.v`

### J13 · imprécis · gravité faible · extrait seulement

- **Texte :** ≈ 200 to 350 physical
- **Problème :** The page itself (line 731) gives 384 physical vector registers for Zen 5.
- **Correction proposée :** ≈ 190 to 380 physical
- **Preuve :** <https://www.hwcooling.net/en/zen-5-amds-most-innovative-core-since-the-original-zen-analysis/2/> : snippet: Zen 4 had only 192 registers, but Zen 5 has 384 registers
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.vector-unit.numbers.3.v`

### J14 · imprécis · gravité faible · extrait seulement

- **Texte :** ≈ 200 to 350 registers of 256 or 512 bits
- **Problème :** Contradicts line 731 of the page: 384 on Zen 5.
- **Correction proposée :** ≈ 190 to 380 registers of 256 or 512 bits
- **Preuve :** <https://www.hwcooling.net/en/zen-5-amds-most-innovative-core-since-the-original-zen-analysis/2/> : snippet: Zen 4 had only 192 registers, but Zen 5 has 384 registers
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.register-file.what.0`

### J15 · imprécis · gravité faible · extrait seulement

- **Texte :** ≈ 190 to 350 of 256 or 512 bits
- **Problème :** Contradicts line 731 of the page: 384 on Zen 5.
- **Correction proposée :** ≈ 190 to 380 of 256 or 512 bits
- **Preuve :** <https://www.hwcooling.net/en/zen-5-amds-most-innovative-core-since-the-original-zen-analysis/2/> : snippet: Zen 4 had only 192 registers, but Zen 5 has 384 registers
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.register-file.numbers.1.v`

### J16 · périmé · gravité faible

- **Texte :** P-core frequency of ≈ 3.2 to 4.4 GHz depending on the generation
- **Problème :** M4 P-cores reach 4.5 GHz and the fastest M5 cores 4.6 GHz.
- **Correction proposée :** P-core frequency of ≈ 3.2 to 4.6 GHz depending on the generation
- **Preuve :** <https://eclecticlight.co/2026/04/13/cpu-core-frequencies-updated-for-all-current-apple-silicon-macs/> : M4 ... P 4512 MHz or 4.5 GHz; M5 ... S 4608 MHz or 4.6 GHz
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.clock.examples.3`

### J17 · périmé · gravité faible

- **Texte :** ≈ 320 (Zen 4), ≈ 450 (Zen 5), ≈ 500 to 580 (Golden Cove, Lion Cove)
- **Problème :** AMD's Zen 6 (server parts, 2026) raises the ROB to 640 entries.
- **Correction proposée :** ≈ 320 (Zen 4), ≈ 450 (Zen 5), 640 (Zen 6), ≈ 500 to 580 (Golden Cove, Lion Cove)
- **Preuve :** <https://www.techpowerup.com/review/amd-zen-6-technical-deep-dive/4.html> : Integer physical register file: 352 entries, up from 240. Reorder buffer: 640 entries, up from 448
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.rob.numbers.0.v`

### J18 · périmé · gravité faible

- **Texte :** ≈ 220 to 300 on recent x86 (Zen 4: 224, Golden Cove: 280)
- **Problème :** Zen 6 (2026) has 352 physical integer registers.
- **Correction proposée :** ≈ 220 to 350 on recent x86 (Zen 4: 224, Golden Cove: 280, Zen 6: 352)
- **Preuve :** <https://www.techpowerup.com/review/amd-zen-6-technical-deep-dive/4.html> : Integer physical register file: 352 entries, up from 240. Reorder buffer: 640 entries, up from 448
- **Où :** `src/cpu/data.{en,fr}.json` → `cards.register-file.numbers.0.v`

## library/embedded

### C1 · faux · gravité moyenne

- **Texte :** (EMC Directive 2014/30/EU, plus the Radio Equipment Directive 2014/53/EU if it transmits)
- **Problème :** The two directives do not add up: radio equipment is excluded from the EMC Directive's scope and is covered by the RED instead, which carries its own EMC requirement.
- **Correction proposée :** (EMC Directive 2014/30/EU, or instead the Radio Equipment Directive 2014/53/EU, which includes its own EMC requirements, if it transmits)
- **Preuve :** <https://www.legislation.gov.uk/eudr/2014/30/article/2> : This Directive shall not apply to: (a) equipment covered by Directive 1999/5/EC ; <https://www.legislation.gov.uk/eudr/2014/53/article/50> : Directive 1999/5/EC is repealed... References to the repealed Directive shall be construed as references to this Directive
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.circuits-ce-fcc.desc`

### C2 · faux · gravité moyenne

- **Texte :** or by static analysis of the binary, which is required in avionics.
- **Problème :** Avionics requires WCET to be examined (DO-178C 6.3.4f) but does not impose static analysis; measurement-based approaches are accepted by authorities.
- **Correction proposée :** or by static analysis of the binary. Avionics certification requires the WCET to be justified, without imposing one method.
- **Preuve :** <https://www.rapitasystems.com/wcet-analysis> : One approach to determining WCET that is widely used and currently accepted by certification authorities is manual analysis and measurement.
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.firmware-wcet.desc`

### C3 · trompeur · gravité moyenne · extrait seulement

- **Texte :** NTP is enough for millisecond accuracy over the Internet
- **Problème :** Over the public Internet NTP usually gives a few to tens of milliseconds; about 1 ms is a LAN or best-case figure.
- **Correction proposée :** NTP typically gives an accuracy of a few to a few tens of milliseconds over the Internet
- **Preuve :** <https://www.Wikipedia.org/wiki/SNTP> : snippet: NTP can usually maintain time to within tens of milliseconds over the public Internet, and better than one millisecond in local area networks under ideal conditions ; <https://www.eecis.udel.edu/~mills/exec.html> : snippet: For an intercontinental Internet path, the accuracy can be up to several tens of milliseconds
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.distributed-clock-sync.desc`

### C4 · faux · gravité moyenne

- **Texte :** ≈ 6 mA peak · ≈ 10 µA average
- **Problème :** Contradicts the page's own figures: 2 µA asleep (step 1) and 5 ms awake out of 30 s (step 13) at a 6 mA peak give at most about 3 µA on average. Line 38 repeats ten microamperes and needs the same change.
- **Correction proposée :** ≈ 6 mA peak · ≈ 3 µA average
- **Preuve :** computed: 2 µA + 6000 µA × 5 ms / 30 000 ms = 3.0 µA
- **Où :** `src/embedded/data.{en,fr}.json` → `journey.steps.budget-energie.tag`

### C6 · périmé · gravité moyenne

- **Texte :** OpenLane chains open source tools (Yosys, OpenROAD, Magic, KLayout, Netgen) to go from Verilog to GDSII.
- **Problème :** OpenLane only receives critical fixes and its own repository sends new designs to LibreLane, its successor. Also affects lines 1386, 1422, 1426 and 1430, which tell students to install OpenLane.
- **Correction proposée :** OpenLane, now succeeded by LibreLane, chains open source tools (Yosys, OpenROAD, Magic, KLayout, Netgen) to go from Verilog to GDSII.
- **Preuve :** <https://github.com/The-OpenROAD-Project/OpenLane> : OpenLane is not recommended for new projects or designs. For new designs, kindly check out the successor to the OpenLane flow, the LibreLane flow infrastructure ; <https://fossi-foundation.org/blog/2025-08-17-librelane> : the release of LibreLane, the successor to OpenLane
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.chip-design-openlane.desc`

### C7 · périmé · gravité moyenne

- **Texte :** Install OpenLane/OpenROAD and implement a small design
- **Problème :** Actionable advice pointing at a tool whose repository says it is not recommended for new designs.
- **Correction proposée :** Install LibreLane (OpenLane's successor)/OpenROAD and implement a small design
- **Preuve :** <https://github.com/The-OpenROAD-Project/OpenLane> : OpenLane is not recommended for new projects or designs.
- **Où :** `src/embedded/data.{en,fr}.json` → `specs.physical-design.start.2`

### C10 · périmé · gravité moyenne

- **Texte :** The main obligations apply from late 2027.
- **Problème :** True but omits that the reporting duty named in the same sentence has already applied since 11 September 2026.
- **Correction proposée :** Reporting has been mandatory since 11 September 2026; the main obligations apply from 11 December 2027.
- **Preuve :** <https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act> : The main obligations introduced by the Act will apply from 11 December 2027, with reporting obligations to apply as of 11 September 2026.
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.security-cra.desc`

### C14 · imprécis · gravité moyenne

- **Texte :** exchanges one bit per edge on two data wires
- **Problème :** In standard SPI one bit is exchanged each way per clock cycle: one edge shifts, the other samples. One bit per edge would be double data rate.
- **Correction proposée :** exchanges one bit each way per clock cycle on two data wires
- **Preuve :** <https://en.wikipedia.org/wiki/Serial_Peripheral_Interface> : During each SPI clock cycle, full-duplex transmission of a single bit occurs.
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.c-spi.desc`

### C15 · trompeur · gravité moyenne · extrait seulement

- **Texte :** You need a MOSFET whose threshold voltage works with 3.3 V (logic level)
- **Problème :** Classic selection mistake: at the threshold voltage the MOSFET barely conducts. What matters is an RDS(on) specified at the available gate voltage.
- **Correction proposée :** You need a logic-level MOSFET, whose on-resistance is specified for a gate voltage of 3.3 V or less,
- **Preuve :** <https://ti.com/lit/pdf/slpa021> : snippet: A common mistake is driving the FET gate at the incorrect voltage. Often VGS is too low to achieve RDS(on) specified in the data sheet.
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.devices-mosfet-switch.desc`

### C5 · imprécis · gravité faible

- **Texte :** at about ten microamperes, a 1,000 mAh cell lasts years
- **Problème :** Same inconsistency as line 37: the page's own figures give about 3 µA. The conclusion (years) stays true.
- **Correction proposée :** at about three microamperes, a 1,000 mAh cell lasts years
- **Preuve :** computed: 2 µA + 6000 µA × 5/30000 = 3 µA; 1000 mAh / 10 µA = 11.4 years, before self-discharge
- **Où :** `src/embedded/data.{en,fr}.json` → `journey.steps.budget-energie.body`

### C8 · périmé · gravité faible

- **Texte :** with increasingly demanding levels 1 to 3 (level 3 includes physical attacks)
- **Problème :** The scheme now has a Level 4 (iSE/SE), and GlobalPlatform took over its governance in September 2025.
- **Correction proposée :** with increasingly demanding levels 1 to 4 (physical attacks are covered from level 3)
- **Preuve :** <https://www.psacertified.org/getting-certified/silicon-vendor/overview/> : PSA Certified Level 4 iSE/SE Provides lab based, high attack potential, testing of the Secure Enclave or Secure Element ; <https://globalplatform.org/latest-news/globalplatform-to-drive-next-phase-of-growth-for-psa-certified-accelerating-security-adoption/> : snippet: GlobalPlatform announced today it will assume governance of PSA Certified
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.security-psa-certified.desc`

### C9 · imprécis · gravité faible

- **Texte :** no known vulnerabilities at release
- **Problème :** The regulation says no known exploitable vulnerabilities, a much narrower demand.
- **Correction proposée :** no known exploitable vulnerabilities at release
- **Preuve :** <https://www.european-cyber-resilience-act.com/Cyber_Resilience_Act_Annex_1.html> : Products with digital elements shall be delivered without any known exploitable vulnerabilities
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.security-cra.desc`

### C11 · périmé · gravité faible

- **Texte :** MISRA C:2023 (official guidelines)
- **Problème :** A newer edition exists.
- **Correction proposée :** MISRA C:2025 (official guidelines)
- **Preuve :** <https://misra.org.uk/misra-c/> : MISRA C:2025 was published in March 2025, providing an incremental update to the guidance
- **Où :** `src/embedded/data.{en,fr}.json` → `specs.safety-critical.platforms.1`

### C12 · périmé · gravité faible

- **Texte :** EN 50128 for rail
- **Problème :** EN 50128 has been superseded by EN 50716:2023 and is listed as withdrawn (amendment A1: effective 30 October 2026). Line 1558 already names both.
- **Correction proposée :** EN 50716, formerly EN 50128, for rail
- **Preuve :** <https://genorma.com/en/standards/en-50716-2023> : WITHDRAWN EN 50128:2011 ... NOW PUBLISHED EN 50716:2023 ; <https://genorma.com/en/project/show/cenelec:proj:70120> : EN 50128:2011/A1:2020 ... Withdrawal effective Oct 30, 2026
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.security-iec-61508.desc`

### C13 · périmé · gravité faible · extrait seulement

- **Texte :** AMD/Xilinx or Intel training is valued
- **Problème :** Intel sold 51% of its FPGA business; Altera is operationally independent. Lines 744 and 749 already say Altera.
- **Correction proposée :** AMD/Xilinx or Altera (formerly Intel) training is valued
- **Preuve :** <https://www.silverlake.com/altera-closes-silver-lake-investment-to-become-worlds-largest-pure-play-fpga-solutions-provider/> : snippet: Silver Lake has completed its acquisition of a 51% stake in the company from Intel Corporation, which will retain a 49% stake
- **Où :** `src/embedded/data.{en,fr}.json` → `specs.fpga.certs.1`

### C16 · imprécis · gravité faible

- **Texte :** a discharge of several kilovolts lasting a few nanoseconds
- **Problème :** Only the first peak is that short (rise about 0.8 ns); the standard's waveform still specifies substantial current at 30 and 60 ns.
- **Correction proposée :** a discharge of several kilovolts, with a peak in about a nanosecond and a tail of tens of nanoseconds
- **Preuve :** <https://en.wikipedia.org/wiki/IEC_61000-4-2> : transient rise time ... is 0.8 ns (±25%) ... currents should be measured in 30 ns and 60 ns for each of the test levels
- **Où :** `src/embedded/data.{en,fr}.json` → `nodes.circuits-esd.desc`

### C17 · imprécis · gravité faible

- **Texte :** The linker script decided before compilation where each section goes in that memory map.
- **Problème :** The script is applied by the linker, after compilation; the point is that placement is fixed at build time, not at run time.
- **Correction proposée :** The linker script decided at build time where each section goes in that memory map.
- **Preuve :** <https://sourceware.org/binutils/docs/ld/Scripts.html> : The main purpose of the linker script is to describe how the sections in the input files should be mapped into the output file
- **Où :** `src/embedded/data.{en,fr}.json` → `journey.steps.memoires.body`

## library/infra

### I1 · périmé · gravité moyenne

- **Texte :** a free Microsoft 365 developer tenant with Intune and a few compliance policies
- **Problème :** The free developer sandbox is now reserved for Visual Studio Pro/Enterprise subscribers, certain partners and support-contract customers; an ordinary student cannot obtain it.
- **Correction proposée :** a Microsoft 365 trial tenant with Intune and a few compliance policies (the free developer tenant now requires an eligible subscription)
- **Preuve :** <https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq> : If you have an eligible Visual Studio Professional or Enterprise standard subscription, you qualify for a Microsoft 365 developer subscription. [Other paths: ISV Success Program / eligible partner tiers, Premier or Unified Support contract] ; <https://devblogs.microsoft.com/microsoft365dev/microsoft-365-developer-program-updates-new-sandbox-options-and-retirement-of-legacy-sandboxes/> : If you don't qualify, a Microsoft 365 trial or business plan lets you choose the licenses and add-ons your solution needs.
- **Où :** `src/infra/data.{en,fr}.json` → `specs.endpoint.projects42.2`

### I2 · périmé · gravité moyenne

- **Texte :** Open a Microsoft 365 developer tenant and configure Entra ID and Intune in it
- **Problème :** Same problem: this first step fails for most readers, who do not qualify for a developer tenant.
- **Correction proposée :** Open a Microsoft 365 trial tenant and configure Entra ID and Intune in it
- **Preuve :** <https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq> : If you have an eligible Visual Studio Professional or Enterprise standard subscription, you qualify for a Microsoft 365 developer subscription. [Other paths: ISV Success Program / eligible partner tiers, Premier or Unified Support contract] ; <https://devblogs.microsoft.com/microsoft365dev/microsoft-365-developer-program-updates-new-sandbox-options-and-retirement-of-legacy-sandboxes/> : If you don't qualify, a Microsoft 365 trial or business plan lets you choose the licenses and add-ons your solution needs.
- **Où :** `src/infra/data.{en,fr}.json` → `specs.endpoint.start.3`

### I3 · périmé · gravité moyenne

- **Texte :** Microsoft MS-102 (Microsoft 365 Administrator)
- **Problème :** The exam and its certification were retired on 30 November 2026 and can no longer be taken.
- **Correction proposée :** Microsoft AB-650 (replaces MS-102, retired in November 2026)
- **Preuve :** <https://learn.microsoft.com/en-us/credentials/retired-certification-exams> : Recently retired exams ... These exams can no longer be taken. MS-102 Microsoft 365 Certified: Administrator Expert, November 30, 2026 ; <https://learn.microsoft.com/en-us/credentials/retired-certifications> : snippet: AB-650 (Microsoft 365 Certified: AI Services Administrator Associate) is listed as the recommended new certification
- **Où :** `src/infra/data.{en,fr}.json` → `specs.endpoint.certs.2`

### I4 · périmé · gravité moyenne

- **Texte :** AWS Security Specialty or Azure AZ-500
- **Problème :** AZ-500 was retired on 31 August 2026. The AWS half still holds.
- **Correction proposée :** AWS Security Specialty or Microsoft SC-500 (successor to AZ-500)
- **Preuve :** <https://learn.microsoft.com/en-us/credentials/retired-certification-exams> : Recently retired exams ... AZ-500 Microsoft Certified: Azure Security Engineer Associate, August 31, 2026 ; <https://www.pearsonvue.com/us/en/microsoft/updates.html> : snippet: SC-500 named as the related new certification
- **Où :** `src/infra/data.{en,fr}.json` → `specs.devsecops.certs.1`

### I6 · périmé · gravité moyenne

- **Texte :** Red Hat Certified Specialist in Virtualization
- **Problème :** EX318, the exam behind this certification, is retired; it covered Red Hat Virtualization, a discontinued product.
- **Correction proposée :** RHCSA (Red Hat's virtualization specialist exam is retired)
- **Preuve :** <https://www.redhat.com/en/services/training/ex318-red-hat-certified-specialist-virtualization-exam> : Retired - Red Hat Certified Specialist in Virtualization exam. The certification associated with this exam SKU has been retired.
- **Où :** `src/infra/data.{en,fr}.json` → `specs.virt-storage.certs.3`

### I7 · périmé · gravité moyenne

- **Texte :** PagerDuty or Opsgenie
- **Problème :** Opsgenie has not been sold since June 2025 and shuts down on 5 April 2027; it should not be shown as a current choice.
- **Correction proposée :** PagerDuty or Jira Service Management
- **Preuve :** <https://www.atlassian.com/blog/company-news/evolution-of-it-operations> : Opsgenie end of sale – effective June 4th, 2025 ... end of support – effective April 5th, 2027: On this date, access to Opsgenie will be shut off
- **Où :** `src/infra/data.{en,fr}.json` → `journey.steps.alerte-p99.body`

### I8 · périmé · gravité moyenne

- **Texte :** an on-call tool (PagerDuty, Opsgenie)
- **Problème :** Same product, end of sale June 2025 and shutdown in April 2027.
- **Correction proposée :** an on-call tool (PagerDuty, Jira Service Management)
- **Preuve :** <https://www.atlassian.com/blog/company-news/evolution-of-it-operations> : Opsgenie end of sale – effective June 4th, 2025 ... end of support – effective April 5th, 2027: On this date, access to Opsgenie will be shut off
- **Où :** `src/infra/data.{en,fr}.json` → `specs.sre.day`

### I9 · faux · gravité moyenne

- **Texte :** A tab or a one-space shift changes the structure with no visible error; the file stays valid but no longer means the same thing.
- **Problème :** True for some space shifts, false for tabs: YAML forbids tabs in indentation, so a parser rejects the file.
- **Correction proposée :** A shift of a few spaces can change the structure with no visible error: the file stays valid but no longer means the same thing. A tab in the indentation is forbidden and makes parsing fail.
- **Preuve :** <https://yaml.org/spec/1.2.2/> : To maintain portability, tab characters must not be used in indentation ; <https://yaml.org/spec/1.2.2/> : computed: PyYAML on 'a:\n\tb: 1' raises "found character '\t' that cannot start any token"
- **Où :** `src/infra/data.{en,fr}.json` → `nodes.languages-yaml-pitfalls.desc`

### I5 · périmé · gravité faible

- **Texte :** AWS DevOps Engineer Professional or Azure AZ-400 (with experience)
- **Problème :** AZ-400 can still be taken today but retires on 1 February 2027, about five weeks away: no longer a sensible target.
- **Correction proposée :** AWS DevOps Engineer Professional (with experience); Azure AZ-400 retires on 1 February 2027
- **Preuve :** <https://learn.microsoft.com/en-us/credentials/retired-certification-exams> : Exams scheduled to retire: AZ-400 Microsoft Certified: DevOps Engineer Expert, February 01, 2027
- **Où :** `src/infra/data.{en,fr}.json` → `specs.devops.certs.2`

### I10 · périmé · gravité faible

- **Texte :** Four metrics from the DORA research program (the book Accelerate, 2018): deployment frequency, lead time from commit to production, change failure rate, and time to restore service after a failure.
- **Problème :** These are the historical four. DORA redefined time to restore as failed deployment recovery time in 2023 and added a fifth metric, deployment rework rate, in 2024.
- **Correction proposée :** Metrics from the DORA research program, four at first (the book Accelerate, 2018): deployment frequency, lead time from commit to production, change failure rate, and recovery time after a failed deployment. A fifth, the deployment rework rate, was added in 2024.
- **Preuve :** <https://dora.dev/guides/dora-metrics/history/> : "time to restore service" was renamed and redefined as failed deployment recovery time ... DORA now utilizes five metrics
- **Où :** `src/infra/data.{en,fr}.json` → `nodes.applications-dora.desc`

### I11 · périmé · gravité faible

- **Texte :** defines requirement levels for builds: scripted build, signed provenance, isolated build that the developer cannot tamper with
- **Problème :** "Scripted build" was level 1 of the v0.1 draft. Since v1.0, Build L1 only requires provenance to exist, L2 signed provenance from a hosted platform, L3 a hardened platform.
- **Correction proposée :** defines requirement levels for builds: provenance exists, provenance signed by a hosted build platform, hardened platform whose builds cannot be tampered with
- **Preuve :** <https://slsa.dev/spec/v1.0/levels> : Build L1: Provenance exists; Build L2: Hosted build platform; Build L3: Hardened builds ; <https://slsa.dev/spec/v0.1/levels> : The build process must be fully scripted/automated and generate provenance.
- **Où :** `src/infra/data.{en,fr}.json` → `nodes.security-slsa.desc`

### I12 · imprécis · gravité faible

- **Texte :** Let's Encrypt certificates last 90 days
- **Problème :** Still the default today, but the default drops to 64 days on 10 February 2027 and 45 days in February 2028.
- **Correction proposée :** Let's Encrypt certificates last 90 days (64 from February 2027, 45 from February 2028)
- **Preuve :** <https://letsencrypt.org/upcoming-features/> : We will first decrease to 64 days on February 10, 2027, and then to 45 days on February 16, 2028. ; <https://letsencrypt.org/docs/cert-lifetimes/> : 90-day lifetimes. This remains the default lifetime
- **Où :** `src/infra/data.{en,fr}.json` → `nodes.networks-acme.desc`

### I13 · imprécis · gravité faible

- **Texte :** After Redis changed its license in 2024, the Valkey fork appeared under the Linux Foundation.
- **Problème :** True but incomplete: a reader concludes Redis is no longer open source, while Redis 8 is also offered under AGPLv3.
- **Correction proposée :** After Redis changed its license in 2024, the Valkey fork appeared under the Linux Foundation; since version 8, Redis is again available under an open source license (AGPLv3).
- **Preuve :** <https://redis.io/blog/agplv3/> : Redis is now available under the AGPLv3 open source license ... starting with Redis 8
- **Où :** `src/infra/data.{en,fr}.json` → `nodes.data-redis.desc`

### I14 · imprécis · gravité faible

- **Texte :** Argo Rollouts (or Flagger) replaces the standard Deployment
- **Problème :** True of Argo Rollouts' Rollout resource; Flagger keeps the Deployment, targets it and creates a -primary copy.
- **Correction proposée :** Argo Rollouts replaces the standard Deployment (Flagger, instead, drives the existing one)
- **Preuve :** <https://docs.flagger.app/usage/how-it-works> : A canary resource can target a Kubernetes Deployment or DaemonSet ... Flagger generates deployment/<targetRef.name>-primary
- **Où :** `src/infra/data.{en,fr}.json` → `journey.steps.canary.body`

### I15 · périmé · gravité faible

- **Texte :** Google Cloud Skills Boost
- **Problème :** The platform has been folded into Google Skills.
- **Correction proposée :** Google Skills
- **Preuve :** <https://cloud.google.com/blog/topics/training-certifications/google-skills-new-home-AI-learning> : As part of Google Skills, we've kept the best of Google Cloud Skills Boost ... on the all-new Google Skills platform
- **Où :** `src/infra/data.{en,fr}.json` → `specs.cloud-eng.platforms.1`

## library/testing

### B10 · faux · gravité moyenne

- **Texte :** is a row of clickable divs, with no role and no label.
- **Problème :** The next sentences say axe-core flags this right away. It does not: plain divs with no role are ordinary text to axe, which cannot see click handlers. A reader would trust the tool for exactly the defect it misses. The proposed fix changes the markup so that axe does fail and the story holds.
- **Correction proposée :** is a div with role="listbox", unlabeled, holding plain clickable divs.
- **Preuve :** <https://raw.githubusercontent.com/dequelabs/axe-core/develop/doc/rule-descriptions.md> : aria-required-children: Ensure elements with an ARIA role that require child roles contain them; label: Ensure every form element has a label ; computed: axe-core 4.14.1 in jsdom on two divs with click listeners and no role: 0 violations; with the divs inside an unlabeled role="listbox": aria-input-field-name and aria-required-children
- **Où :** `src/testing/data.{en,fr}.json` → `journey.steps.accessibilite.body`

### B11 · faux · gravité moyenne

- **Texte :** // Failure: violations 'aria-required-children', 'label'...
- **Problème :** Neither rule can fire on the markup described: aria-required-children only targets elements with a role, and label only targets form fields. With the listbox markup proposed for line 58, axe reports the violations in the fix.
- **Correction proposée :** // Failure: violations 'aria-required-children', 'aria-input-field-name'
- **Preuve :** <https://raw.githubusercontent.com/dequelabs/axe-core/develop/doc/rule-descriptions.md> : aria-required-children: ... elements with an ARIA role that require child roles; label: ... every form element has a label
- **Où :** `src/testing/data.{en,fr}.json` → `journey.steps.accessibilite.code.text`

### B12 · faux · gravité moyenne

- **Texte :** without opening a real network port
- **Problème :** supertest starts the app on an ephemeral port and sends real local HTTP requests; you just do not choose the port. Line 502 ("in memory with supertest") has the same flaw.
- **Correction proposée :** without having to choose or manage a port
- **Preuve :** <https://raw.githubusercontent.com/ladjs/supertest/master/README.md> : if the server is not already listening for connections then it is bound to an ephemeral port for you so there is no need to keep track of ports
- **Où :** `src/testing/data.{en,fr}.json` → `cards.api-tests.code.caption`

### B13 · trompeur · gravité moyenne

- **Texte :** have been proven correct end to end
- **Problème :** Both projects list unproven parts: CompCert's parsing and its assembling/linking, seL4's hand-written assembly and boot code. The page itself warns about such gaps.
- **Correction proposée :** have had their core proven correct, under explicit assumptions
- **Preuve :** <https://compcert.org/compcert-C.html> : This part of CompCert (transformation of C source text to CompCert C abstract syntax trees) is not formally verified ; <https://sel4.systems/Verification/assumptions.html> : there may still be faults remaining in specific low-level parts of the kernel (TLB, cache handling, handwritten assembly, boot code)
- **Où :** `src/testing/data.{en,fr}.json` → `cards.formal-verification.what.2`

### B14 · imprécis · gravité faible

- **Texte :** automated WCAG A/AA analysis
- **Problème :** The code only uses the tags wcag2a and wcag2aa, which cover WCAG 2.0. The page cites WCAG 2.2, whose added criteria need wcag21a, wcag21aa and wcag22aa.
- **Correction proposée :** automated WCAG 2.0 A/AA analysis (add wcag21a, wcag21aa and wcag22aa for 2.2)
- **Preuve :** <https://raw.githubusercontent.com/dequelabs/axe-core/develop/doc/API.md> : wcag2a: WCAG 2.0 Level A; wcag2aa: WCAG 2.0 Level AA; wcag21aa: WCAG 2.1 Level AA; wcag22aa: WCAG 2.2 Level AA
- **Où :** `src/testing/data.{en,fr}.json` → `cards.accessibility-testing.code.caption`

### B15 · périmé · gravité faible

- **Texte :** the top category of the OWASP Top 10 2021
- **Problème :** The current edition is OWASP Top 10:2025; broken access control is still first.
- **Correction proposée :** the top category of the OWASP Top 10 (2021 and 2025)
- **Preuve :** <https://owasp.org/Top10/2025/> : A01:2025 - Broken Access Control ; <https://owasp.org/Top10/> : Redirecting to OWASP Top 10:2025
- **Où :** `src/testing/data.{en,fr}.json` → `cards.security-testing.myth`

### B16 · faux · gravité faible

- **Texte :** introduced in 2011 in the post “The Netflix Simian Army”
- **Problème :** Netflix unveiled Chaos Monkey in December 2010, in its post on lessons from AWS. The Simian Army post came later.
- **Correction proposée :** unveiled in December 2010, extended in 2011 in the post “The Netflix Simian Army”
- **Preuve :** <https://www.infoq.com/news/2012/07/chaos-monkey> : The Netflix team first unveiled the Chaos Monkey in December of 2010 through a blog post explaining the lessons learned from hosting ... on the AWS cloud ; <https://highscalability.com/netflix-continually-test-by-failing-servers-with-chaos-monke/> : 28 Dec 2010: ... randomly failing servers using a tool they built called Chaos Monkey
- **Où :** `src/testing/data.{en,fr}.json` → `cards.chaos-engineering.numbers.0.v`

### B17 · imprécis · gravité faible

- **Texte :** “The Testing Trophy and Testing Classifications” (2018)
- **Problème :** The article is dated June 2021; only the original trophy tweet is from February 2018.
- **Correction proposée :** “The Testing Trophy and Testing Classifications” (2021; idea from 2018)
- **Preuve :** <https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications> : The Testing Trophy and Testing Classifications June 3rd, 2021 ... [tweet] February 6th, 2018
- **Où :** `src/testing/data.{en,fr}.json` → `cards.test-pyramid.numbers.1.v`

### B18 · imprécis · gravité faible

- **Texte :** The BDD Books: Discovery (2017)
- **Problème :** First published in February 2018.
- **Correction proposée :** The BDD Books: Discovery (2018)
- **Preuve :** <https://www.goodreads.com/book/show/39894165> : 111 pages, Kindle Edition First published February 7, 2018 ; <https://leanpub.com/bddbooks-discovery> : Updated 23 February 2018. 100% complete.
- **Où :** `src/testing/data.{en,fr}.json` → `cards.bdd.further.2`

### B19 · imprécis · gravité faible

- **Texte :** Tim Ottinger and Jeff Langr, taken up in
- **Problème :** Ottinger credits the acronym to Brett Schuchert and himself, at Object Mentor. Langr is his co-author on the blog that describes it.
- **Correction proposée :** Brett Schuchert and Tim Ottinger, taken up in
- **Preuve :** <https://agileinaflash.blogspot.com/2009/02/first.html> : Source: Brett Schuchert, Tim Ottinger. In my Object Mentor days Brett and I were looking at ways to improve some class materials on the topic of unit testing
- **Où :** `src/testing/data.{en,fr}.json` → `cards.test-isolation.numbers.0.v`

### B20 · périmé · gravité faible

- **Texte :** continuously to hundreds of open source projects
- **Problème :** OSS-Fuzz now reports about 1,000 projects.
- **Correction proposée :** continuously to about a thousand open source projects
- **Preuve :** <https://github.com/google/oss-fuzz> : As of May 2025, OSS-Fuzz has helped identify and fix over 13,000 vulnerabilities and 50,000 bugs across 1,000 projects
- **Où :** `src/testing/data.{en,fr}.json` → `cards.fuzzing.what.2`

### B21 · imprécis · gravité faible

- **Texte :** // Counterexample: [1000, [1, 1, 1]] -> sum 999
- **Problème :** Presented as tool output, but fast-check shrinks failures, so it would print a much smaller case. The page explains shrinking elsewhere. The arithmetic (999) is right.
- **Correction proposée :** // e.g. 1000 cents over [1, 1, 1] -> sum 999 (fast-check shrinks to a smaller case)
- **Preuve :** computed: ran this property with Math.round shares; fast-check printed Counterexample: [1,[6,6]], Shrunk 61 time(s) (0.5 + 0.5 round to 2)
- **Où :** `src/testing/data.{en,fr}.json` → `journey.steps.property-arrondi.code.text`

### B22 · imprécis · gravité faible

- **Texte :** for hundreds of generated lists
- **Problème :** The code sets no numRuns, so each property runs 100 times, as line 527 says. Lines 24 and 513 use the same "hundreds".
- **Correction proposée :** for a hundred generated lists per property
- **Preuve :** The tool draws a large number of inputs (100 by default in fast-check); computed: 100 runs counted locally
- **Où :** `src/testing/data.{en,fr}.json` → `cards.property-based.code.caption`

## library/ai

### H1 · périmé · gravité moyenne

- **Texte :** Papers with Code and arXiv
- **Problème :** Papers with Code was shut down in July 2025; the domain now redirects to Hugging Face Trending Papers. Same problem on line 1211.
- **Correction proposée :** Hugging Face Papers and arXiv
- **Preuve :** <https://paperswithcode.com/> : opened: redirects to https://huggingface.co/papers/trending ; <https://www.codesota.com/papers-with-code/shutdown> : snippet: Meta retired the standalone Papers with Code website on July 24, 2025
- **Où :** `src/ai/data.{en,fr}.json` → `specs.ml-research.platforms.4`

### H2 · périmé · gravité moyenne

- **Texte :** Papers with Code (speech and audio)
- **Problème :** Site closed in July 2025, see line 985.
- **Correction proposée :** Hugging Face Papers and arXiv (speech and audio)
- **Preuve :** <https://paperswithcode.com/> : opened: redirects to https://huggingface.co/papers/trending
- **Où :** `src/ai/data.{en,fr}.json` → `specs.speech-audio.platforms.4`

### H3 · périmé · gravité moyenne

- **Texte :** AWS Certified Machine Learning – Specialty (or its successor, ML Engineer – Associate)
- **Problème :** The Specialty exam can no longer be taken since 31 March 2026.
- **Correction proposée :** AWS Certified Machine Learning Engineer – Associate (the older Specialty exam closed in March 2026)
- **Preuve :** <https://aws.amazon.com/certification/certified-machine-learning-specialty/> : This certification is being retired. The last day to take this exam is March 31, 2026.
- **Où :** `src/ai/data.{en,fr}.json` → `specs.ml-engineer.certs.0`

### H4 · périmé · gravité moyenne

- **Texte :** Azure AI Engineer Associate
- **Problème :** Certification and exam AI-102 retired on 30 June 2026; Microsoft names AI-103 (Azure AI App and Agent Developer Associate) as the replacement.
- **Correction proposée :** Azure AI App and Agent Developer Associate
- **Preuve :** <https://learn.microsoft.com/en-us/credentials/retired-certification-exams> : AI-102 Microsoft Certified: Azure AI Engineer Associate June 30, 2026 ; <https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/> : This certification and the renewal assessment are retired. ; <https://www.pearsonvue.com/us/en/microsoft/updates.html> : snippet, via search summary: AI-103 (Azure AI App and Agent Developer Associate) named as the replacement
- **Où :** `src/ai/data.{en,fr}.json` → `specs.ml-engineer.certs.2` ; `src/ai/data.{en,fr}.json` → `specs.ai-engineer.certs.0`

### H5 · périmé · gravité moyenne

- **Texte :** Azure AI Engineer Associate, AWS Certified AI Practitioner
- **Problème :** Azure AI Engineer Associate was retired on 30 June 2026.
- **Correction proposée :** Azure AI App and Agent Developer Associate, AWS Certified AI Practitioner
- **Preuve :** <https://learn.microsoft.com/en-us/credentials/retired-certification-exams> : AI-102 Microsoft Certified: Azure AI Engineer Associate June 30, 2026
- **Où :** `src/ai/data.{en,fr}.json` → `specs.ai-engineer.certs.0`

### H6 · périmé · gravité moyenne

- **Texte :** Google Professional Data Engineer, Azure Data Scientist Associate
- **Problème :** Azure Data Scientist Associate (DP-100) was retired on 1 June 2026.
- **Correction proposée :** for example Google Professional Data Engineer
- **Preuve :** <https://learn.microsoft.com/en-us/credentials/retired-certification-exams> : DP-100 Microsoft Certified: Azure Data Scientist Associate June 01, 2026 ; <https://learn.microsoft.com/en-us/credentials/certifications/azure-data-scientist/> : This certification and the renewal assessment are retired.
- **Où :** `src/ai/data.{en,fr}.json` → `specs.data-science.certs.1`

### H7 · imprécis · gravité moyenne

- **Texte :** So each embedding gets an added vector that encodes its position (sinusoids in the original paper, learned positions or RoPE in more recent models).
- **Problème :** RoPE is not a vector added to the embedding: it rotates queries and keys inside attention. Its paper contrasts itself with additive methods.
- **Correction proposée :** So position has to be injected: a vector added to each embedding (sinusoids in the original paper, or learned positions), or, in more recent models, a rotation of the queries and keys (RoPE).
- **Preuve :** <https://ar5iv.labs.arxiv.org/html/2104.09864> : In contrast to the additive nature of position embedding method adopted in the previous works [...] our approach is multiplicative. ; <https://ar5iv.labs.arxiv.org/html/1706.03762> : we add "positional encodings" to the input embeddings
- **Où :** `src/ai/data.{en,fr}.json` → `nodes.ai-dl-positional-encoding.desc`

### H8 · imprécis · gravité moyenne

- **Texte :** Computing a softmax naively makes exp() overflow as soon as scores exceed a few hundred.
- **Problème :** True only in FP64 (about 709). In FP32, the usual precision in deep learning, the limit is about 88.7, and about 11 in FP16.
- **Correction proposée :** Computing a softmax naively makes exp() overflow as soon as a score exceeds about 88 in FP32, or 11 in FP16.
- **Preuve :** ln(3.4028e38)=88.72 (FP32); ln(65504)=11.09 (FP16); ln(1.797e308)=709.78 (FP64)
- **Où :** `src/ai/data.{en,fr}.json` → `nodes.foundations-log-sum-exp.desc`

### H9 · périmé · gravité moyenne

- **Texte :** Downloading a model from an unknown source and loading it amounts to running its code.
- **Problème :** Since PyTorch 2.6 torch.load defaults to weights_only=True, which restricts the unpickler. Arbitrary code runs with older versions or weights_only=False (flaws in the safe mode have been patched too).
- **Correction proposée :** Before PyTorch 2.6, or with weights_only=False, loading a model from an unknown source amounts to running its code.
- **Preuve :** <https://pytorch.org/blog/pytorch2-6/> : we have changed the default value for weights_only parameter of torch.load ; <https://docs.pytorch.org/docs/2.9/generated/torch.load.html> : torch.load() unless weights_only parameter is set to True, uses pickle module implicitly, which is known to be insecure.
- **Où :** `src/ai/data.{en,fr}.json` → `nodes.languages-pickle-risk.desc`

### H10 · trompeur · gravité moyenne

- **Texte :** The symptom is slow training while nvidia-smi does not show 100%.
- **Problème :** nvidia-smi only reports the share of time in which at least one kernel runs, so a GPU used badly (small batches, small kernels, two of the causes listed) can show 100%.
- **Correction proposée :** The symptom is slow training; nvidia-smi may show under 100%, but 100% proves nothing: it only means that a kernel was running.
- **Preuve :** <https://docs.nvidia.com/deploy/nvidia-smi/index.html> : Percent of time over the past sample period during which one or more kernels was executing on the GPU.
- **Où :** `src/ai/data.{en,fr}.json` → `nodes.architecture-low-utilization.desc`

### H11 · imprécis · gravité faible

- **Texte :** the resulting adapter weighs a few megabytes
- **Problème :** For the large models discussed, adapters usually weigh tens of megabytes or more: 35 MB for GPT-3 at rank 4, about 84 MB for an 8B model at rank 16 in 16 bits.
- **Correction proposée :** the resulting adapter weighs from a few megabytes to a few hundred
- **Preuve :** <https://ar5iv.labs.arxiv.org/html/2106.09685> : the checkpoint size is reduced by roughly 10,000x (from 350GB to 35MB) ; snippet figure of 41.94 million adapter parameters (LLaMA 3 8B, rank 16) x 2 bytes = 84 MB
- **Où :** `src/ai/data.{en,fr}.json` → `nodes.ai-llm-lora.desc`

### H12 · non vérifié · gravité faible · extrait seulement

- **Texte :** This assembly step is as complex as the lithography itself.
- **Problème :** No source found that makes this comparison. What is documented is a capacity bottleneck.
- **Correction proposée :** This assembly step is delicate, and its limited capacity has held back GPU production.
- **Preuve :** <https://www.tomshardware.com/tech-industry/tsmc-struggles-meet-demand-for-cowos-packaging-holding-back-ai-and-hpc-silicon-production-report> : snippet: larger interposers mean fewer per 300-mm wafer, straining CoWoS production capacity; nothing on complexity relative to lithography
- **Où :** `src/ai/data.{en,fr}.json` → `nodes.fabrication-advanced-packaging.desc`

### H13 · périmé · gravité faible

- **Texte :** Take the AI Safety Fundamentals curriculum (BlueDot Impact)
- **Problème :** The AI Safety Fundamentals site was folded into BlueDot Impact; its catalogue now lists Technical AI Safety, AGI Strategy and others. Line 1233 has the same name.
- **Correction proposée :** Take the Technical AI Safety course (BlueDot Impact, formerly AI Safety Fundamentals)
- **Preuve :** <https://aisafetyfundamentals.com/> : opened: redirects to bluedot.org, courses listed: Future of AI, AGI Strategy, Biosecurity, Frontier AI Governance, Technical AI Safety ; <https://blog.bluedot.org/p/course-website-consolidation> : snippet: you might know us as AI Safety Fundamentals or Biosecurity Fundamentals
- **Où :** `src/ai/data.{en,fr}.json` → `specs.ai-safety.start.1`

## library/architecture

### B1 · faux · gravité moyenne

- **Texte :** Git, which rebuilds the file tree from commit history
- **Problème :** Git does not replay history to obtain files: each commit points to a full tree snapshot, so a checkout reads one commit. This is the opposite of event sourcing, where state is recomputed from events.
- **Correction proposée :** Bank statements, where the balance follows from the list of transactions
- **Preuve :** <https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%253F> : every time you commit ... Git basically takes a picture of what all your files look like at that moment and stores a reference to that snapshot ; <https://git-scm.com/book/en/v2/Git-Internals-Git-Objects> : The format for a commit object is simple: it specifies the top-level tree for the snapshot of the project at that point
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.event-sourcing.examples.1`

### B2 · trompeur · gravité moyenne

- **Texte :** or Git, which stores commits rather than “current” files
- **Problème :** In a passage on rebuilding state by replaying events, it suggests Git stores changes to replay. Git stores a snapshot of all files per commit. Only the append-only history is analogous.
- **Correction proposée :** or, in part, Git, which keeps its whole history (but as a full snapshot per commit, not as events to replay)
- **Preuve :** <https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%253F> : every time you commit ... Git basically takes a picture of what all your files look like at that moment and stores a reference to that snapshot ; <https://git-scm.com/book/en/v2/Git-Internals-Git-Objects> : The format for a commit object is simple: it specifies the top-level tree for the snapshot of the project at that point
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.event-sourcing.what.1`

### B3 · imprécis · gravité faible

- **Texte :** rebuild only what is affected, and cache the results: Bazel, Nx, Turborepo, and pnpm, npm, or Yarn workspaces
- **Problème :** Package-manager workspaces link and install local packages; the task caching listed here comes from Bazel, Nx or Turborepo.
- **Correction proposée :** rebuild only what is affected, and cache the results: Bazel, Nx, Turborepo, often on top of pnpm, npm, or Yarn workspaces, which link the packages together
- **Preuve :** <https://raw.githubusercontent.com/npm/cli/latest/docs/lib/content/using-npm/workspaces.md> : Workspaces is a generic term that refers to the set of features in the npm cli that provides support for managing multiple packages ... It automates the linking process as part of npm install (no mention of caching) ; <https://nx.dev/docs/guides/comparisons/nx-vs-turborepo> : Both Nx and Turborepo ... provide task scheduling, caching (local and remote), and affected detection
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.monorepo.what.2`

### B4 · imprécis · gravité faible · extrait seulement

- **Texte :** 2nd edition with Pramod Sadalage, 2023
- **Problème :** The second edition came out in late 2022. The same year appears on line 1338.
- **Correction proposée :** 2nd edition with Pramod Sadalage, 2022
- **Preuve :** <https://www.oreilly.com/library/view/building-evolutionary-architectures/9781492097532/> : snippet: Release date: November 2022; copyright page: December 2022: Second Edition, 2022-11-22: First Release
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.fitness-functions.numbers.0.v`

### B5 · imprécis · gravité faible · extrait seulement

- **Texte :** 2nd ed. (2023)
- **Problème :** Same date error as line 1327: second edition released in late 2022.
- **Correction proposée :** 2nd ed. (2022)
- **Preuve :** <https://www.oreilly.com/library/view/building-evolutionary-architectures/9781492097532/> : snippet: Release date: November 2022; December 2022: Second Edition
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.fitness-functions.further.0`

### B6 · imprécis · gravité faible

- **Texte :** Emily Bache's Gilded Rose kata, a classic refactoring exercise.
- **Problème :** The kata was created by Terry Hughes; Emily Bache maintains the well-known multi-language repository. Line 1451 has the same attribution.
- **Correction proposée :** The Gilded Rose kata (Terry Hughes, popularized by Emily Bache), a classic refactoring exercise.
- **Preuve :** <https://raw.githubusercontent.com/emilybache/GildedRose-Refactoring-Kata/main/README.md> : This Kata was originally created by Terry Hughes
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.refactoring.examples.2`

### B7 · imprécis · gravité faible

- **Texte :** The Gilded Rose kata (Emily Bache)
- **Problème :** Same attribution as line 1406.
- **Correction proposée :** The Gilded Rose kata (Terry Hughes, popularized by Emily Bache)
- **Preuve :** <https://raw.githubusercontent.com/emilybache/GildedRose-Refactoring-Kata/main/README.md> : This Kata was originally created by Terry Hughes
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.legacy-code.examples.0`

### B8 · imprécis · gravité faible

- **Texte :** "unique" only means per process.
- **Problème :** For multi-worker code in Node.js, each worker thread loads its own copy of the module, so there can be several instances within one process.
- **Correction proposée :** "unique" only means per process, or even per worker thread in Node.js.
- **Preuve :** computed: ran a module singleton on Node v26.14.0; main set n=42, a worker thread in the same process saw n=1
- **Où :** `src/architecture/data.{en,fr}.json` → `cards.singleton.inside.4`

### B9 · imprécis · gravité faible

- **Texte :** which finally fixes the rounding errors from the start
- **Problème :** Internal contradiction: step 5 (line 20) already switched to integer cents, so those float errors were gone by then.
- **Correction proposée :** which now guarantees everywhere the whole-cent amounts introduced with the pricing function
- **Preuve :** We move it into a pure function ... and switch to integer cents.
- **Où :** `src/architecture/data.{en,fr}.json` → `journey.steps.order-aggregate.body`

## library/systems

### G1 · faux · gravité moyenne

- **Texte :** A PUE of 1.1 means 10% of the energy goes to cooling, electrical losses, and so on.
- **Problème :** PUE = total / IT energy. At 1.1 the overhead is 0.1 of the IT energy, i.e. 0.1/1.1 = 9.1% of the total; the sentence reads as 10% of the datacenter's energy, contradicting the definition just before it. (The gap grows with PUE: at 2.0 it is 100% of IT, 50% of total.)
- **Correction proposée :** A PUE of 1.1 means cooling, electrical losses, and so on add 10% on top of the IT equipment's energy.
- **Preuve :** computed: 0.1/1.1 = 0.0909 ; <https://www.hpe.com/in/en/what-is/pue.html> : snippet: PUE is a ratio of total facility energy to the energy used by IT equipment
- **Où :** `src/systems/data.{en,fr}.json` → `nodes.c-pue.desc`

### G2 · imprécis · gravité moyenne

- **Texte :** A page that calls 100 services almost always hits the p99 of one of them
- **Problème :** With 100 independent calls the chance of at least one above its p99 is 1-0.99^100 = 63%: a majority, not 'almost always'.
- **Correction proposée :** A page that calls 100 services has about a 63% chance of hitting the p99 of at least one of them
- **Preuve :** computed: 1-0.99**100 = 0.634 ; <https://blog.acolyer.org/2015/01/15/the-tail-at-scale/> : snippet: a request that fans out to 100 such servers in parallel is slow about 63% of the time
- **Où :** `src/systems/data.{en,fr}.json` → `nodes.c-perceived-latency.desc`

### G4 · périmé · gravité moyenne

- **Texte :** A recent datacenter GPU draws up to several hundred watts (700 W for an H100 SXM)
- **Problème :** The H100 figure is right, but newer datacenter GPUs exceed a kilowatt: B200 about 1,000-1,200 W, B300 reported at 1,400 W.
- **Correction proposée :** A datacenter GPU draws from several hundred watts to more than a kilowatt (700 W for an H100 SXM, about 1,000 W or more for the Blackwell generation)
- **Preuve :** <https://www.nvidia.com/en-us/data-center/h100/> : Max Thermal Design Power (TDP) Up to 700W (configurable) ; <https://www.tomshardware.com/tech-industry/artificial-intelligence/nvidias-next-gen-b300-gpus-have-1-400w-tdp-deliver-50-percent-more-ai-horsepower-report> : snippet: the B300 comes at the cost of a massive 1,400W TDP, just 200W higher than the GB200
- **Où :** `src/systems/data.{en,fr}.json` → `nodes.ai-energy-cost.desc`

### G6 · périmé · gravité moyenne

- **Texte :** AWS SysOps Administrator
- **Problème :** Renamed AWS Certified CloudOps Engineer - Associate; the new exam (SOA-C03) replaced the old one on 30 September 2025.
- **Correction proposée :** AWS CloudOps Engineer, formerly SysOps Administrator
- **Preuve :** <https://aws.amazon.com/certification/certified-cloudops-engineer-associate/> : AWS Certified CloudOps Engineer - Associate (formerly known as AWS Certified SysOps Administrator - Associate)
- **Où :** `src/systems/data.{en,fr}.json` → `specs.sre.certs.3`

### G7 · périmé · gravité moyenne

- **Texte :** Contribute to a storage project (Ceph, OpenZFS, Btrfs, MinIO, SeaweedFS)
- **Problème :** The MinIO repository is archived and read-only, so contributing is impossible. MinIO is also listed at line 1115 as a stack one works on, which can stay.
- **Correction proposée :** Contribute to a storage project (Ceph, OpenZFS, Btrfs, SeaweedFS)
- **Preuve :** <https://github.com/minio/minio> : This repository was archived by the owner on Apr 25, 2026. It is now read-only. [...] THIS REPOSITORY IS NO LONGER MAINTAINED.
- **Où :** `src/systems/data.{en,fr}.json` → `specs.storage.start.4`

### G8 · périmé · gravité moyenne

- **Texte :** there are vendor certifications (Red Hat Ceph Storage, NetApp)
- **Problème :** Red Hat's Ceph exam EX260 is marked retired.
- **Correction proposée :** there are vendor certifications (NetApp, for example)
- **Preuve :** <https://www.redhat.com/en/services/training/retired-ex260-red-hat-certified-specialist-in-ceph-cloud-storage-exam> : EX260 Retired - Red Hat Certified Specialist in Ceph Cloud Storage exam
- **Où :** `src/systems/data.{en,fr}.json` → `specs.storage.certs.0`

### G3 · imprécis · gravité faible

- **Texte :** When a request fans out to dozens of servers, its latency is that of the slowest one: a single server's p99 becomes the typical latency of the whole.
- **Problème :** The p99 becomes the median only from about 69 servers (0.99^69 = 0.5); with 50 servers 39% of requests reach it. 'A hundred or so' makes the claim true.
- **Correction proposée :** When a request fans out to a hundred servers, its latency is that of the slowest one: a single server's p99 becomes the typical latency of the whole.
- **Preuve :** computed: 1-0.99**50 = 0.395; ln 0.5/ln 0.99 = 69
- **Où :** `src/systems/data.{en,fr}.json` → `nodes.dist-tail-latency.desc`

### G5 · imprécis · gravité faible

- **Texte :** fq provides the pacing BBR relies on
- **Problème :** fq is no longer required: without it, the TCP stack paces BBR itself.
- **Correction proposée :** fq can provide the pacing BBR relies on (otherwise TCP paces internally)
- **Preuve :** <https://raw.githubusercontent.com/torvalds/linux/master/net/ipv4/tcp_bbr.c> : NOTE: BBR might be used with the fq qdisc ("man tc-fq") with pacing enabled, otherwise TCP stack falls back to an internal pacing
- **Où :** `src/systems/data.{en,fr}.json` → `nodes.networks-aqm.desc`

## library/system-design

### C18 · périmé · gravité moyenne

- **Texte :** Read chapters 2, 3, 5, 6, and 7 of Designing Data-Intensive Applications (data models, storage, replication, partitioning, transactions)
- **Problème :** These are first-edition numbers. In the second edition (2026) the same subjects are chapters 3, 4, 6, 7 and 8, so a reader buying the current book would read the wrong chapters.
- **Correction proposée :** Read chapters 3, 4, 6, 7, and 8 of Designing Data-Intensive Applications, 2nd edition (data models, storage, replication, sharding, transactions)
- **Preuve :** <https://ddia.vonng.com/en/toc> : 3. Data Models and Query Languages 4. Storage and Retrieval ... 6. Replication 7. Sharding 8. Transactions ; <https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html> : Designing Data-Intensive Applications, 2nd Edition ... O'Reilly Media, March 2026
- **Où :** `src/sysdesign/data.{en,fr}.json` → `specs.databases.start.2`

### C19 · périmé · gravité moyenne

- **Texte :** Read chapter 11 (Stream Processing) of Designing Data-Intensive Applications
- **Problème :** First-edition number: in the second edition (2026) chapter 11 is Batch Processing and Stream Processing is chapter 12.
- **Correction proposée :** Read chapter 12 (Stream Processing) of Designing Data-Intensive Applications, 2nd edition
- **Preuve :** <https://ddia.vonng.com/en/toc> : 11. Batch Processing ... 12. Stream Processing
- **Où :** `src/sysdesign/data.{en,fr}.json` → `specs.events.start.0`

### C20 · périmé · gravité moyenne

- **Texte :** Azure AI Engineer Associate AI-102
- **Problème :** Microsoft has retired this certification; AI-103 (Azure AI Apps and Agents Developer Associate) is the successor path.
- **Correction proposée :** Azure AI Apps and Agents Developer Associate AI-103
- **Preuve :** <https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/> : This certification and the renewal assessment are retired. ; <https://open-exam-prep.com/blog/ai-102-vs-ai-103-which-exam-2026> : snippet: AI-103 is the Azure AI Apps and Agents Developer Associate
- **Où :** `src/sysdesign/data.{en,fr}.json` → `specs.ai-apps.certs.1`

### C21 · périmé · gravité moyenne

- **Texte :** CPython 3.13 offers an experimental free-threaded build (PEP 703)
- **Problème :** Since Python 3.14 the free-threaded build is officially supported (still optional).
- **Correction proposée :** CPython also offers an optional free-threaded build (PEP 703), experimental in 3.13 and officially supported since 3.14
- **Preuve :** <https://docs.python.org/3/whatsnew/3.14.html> : PEP 779: Free-threaded Python is officially supported
- **Où :** `src/sysdesign/data.{en,fr}.json` → `nodes.lang-python-gil.desc`

### C22 · imprécis · gravité faible

- **Texte :** Redis/Valkey (in memory) or DynamoDB (persistent, managed) answer key lookups in a millisecond or less.
- **Problème :** True of Redis; AWS promises single-digit milliseconds for DynamoDB, not one or less.
- **Correction proposée :** Redis/Valkey (in memory) answers key lookups in a millisecond or less, DynamoDB (persistent, managed) in a few milliseconds.
- **Preuve :** <https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html> : distributed NoSQL database with single-digit millisecond performance at any scale
- **Où :** `src/sysdesign/data.{en,fr}.json` → `nodes.data-db-kv.desc`

### C23 · imprécis · gravité faible

- **Texte :** UUID v7 or Snowflake (timestamp + machine ID + counter)
- **Problème :** The parenthesis describes Snowflake only; UUID v7 is a timestamp followed by random bits, with no machine ID.
- **Correction proposée :** UUID v7 (timestamp + random bits) or Snowflake (timestamp + machine ID + counter)
- **Preuve :** <https://www.rfc-editor.org/rfc/rfc9562.html> : allocating a Unix timestamp in milliseconds in the most significant 48 bits and filling the remaining 74 bits ... with random bits
- **Où :** `src/sysdesign/data.{en,fr}.json` → `nodes.foundations-id-generation.desc`

### C24 · imprécis · gravité faible · extrait seulement

- **Texte :** eWPT / BSCP (PortSwigger)
- **Problème :** The parenthesis reads as covering both, but eWPT belongs to INE Security.
- **Correction proposée :** eWPT (INE Security) / BSCP (PortSwigger)
- **Preuve :** <https://ine.com/security/certifications/ewpt-certification> : snippet: INE's eWPT, professional-level web application penetration tester certification ; <https://portswigger.net/web-security/certification> : snippet: A web security certification, from the makers of Burp Suite
- **Où :** `src/sysdesign/data.{en,fr}.json` → `specs.appsec.certs.2`

## library/ux

### F9 · trompeur · gravité moyenne

- **Texte :** nothing under ~100 ms, an indicator beyond that, progress for long waits
- **Problème :** The usual reference puts the indicator threshold near 1 s, not 100 ms: between 0.1 and 1 s no special feedback is needed.
- **Correction proposée :** nothing special under ~1 s, an indicator beyond that, progress past ~10 s
- **Preuve :** <https://www.nngroup.com/articles/response-times-3-important-limits/> : Normally, no special feedback is necessary during delays of more than 0.1 but less than 1.0 second ... percent-done progress indicators should be used for operations taking more than about 10 seconds
- **Où :** `src/ux/data.{en,fr}.json` → `nodes.networks-skeleton.desc`

### F10 · imprécis · gravité moyenne

- **Texte :** Background-image icons, box-shadow borders, and states signaled only by color disappear
- **Problème :** In forced-colors mode background-image is reset to none only when it is not a url(). url() icons are kept but not recolored, so they may lack contrast; gradients disappear.
- **Correction proposée :** Gradients, box-shadow borders, and states signaled only by color disappear, and background-image icons keep colors that may no longer contrast
- **Preuve :** <https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors> : background-image is forced to 'none' for values that are not url-based ; <https://drafts.csswg.org/css-color-adjust-1/> : background-image computes to none unless the original value contains a url() function
- **Où :** `src/ux/data.{en,fr}.json` → `nodes.os-forced-colors.desc`

### F12 · périmé · gravité moyenne

- **Texte :** APCA is a newer model under study for WCAG 3
- **Problème :** APCA was removed from the WCAG 3 working draft in July 2023, and the draft names no contrast algorithm.
- **Correction proposée :** APCA is a newer model, dropped from the WCAG 3 draft in 2023
- **Preuve :** <https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html> : the working group pulled it from the July 2023 WCAG3 working draft. APCA was only ever exploratory ; <https://w3.org/tr/wcag3> : snippet: the contrast algorithm used in WCAG 3 is yet to be determined
- **Où :** `src/ux/data.{en,fr}.json` → `nodes.physics-relative-luminance.desc`

### F13 · périmé · gravité moyenne

- **Texte :** APCA, proposed for a future version, accounts for polarity and font size.
- **Problème :** Same point as line 726: APCA is no longer in the WCAG 3 draft.
- **Correction proposée :** APCA, once explored for WCAG 3 and removed from its draft in 2023, accounts for polarity and font size.
- **Preuve :** <https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html> : the working group pulled it from the July 2023 WCAG3 working draft
- **Où :** `src/ux/data.{en,fr}.json` → `nodes.foundations-contrast-math.desc`

### F11 · imprécis · gravité faible

- **Texte :** Relative luminance measures the perceived lightness of a color
- **Problème :** Relative luminance is weighted linear light. Perceived lightness is a different, nonlinear quantity (L* or OKLab L), which this page itself treats separately.
- **Correction proposée :** Relative luminance measures how much light a color gives off, weighted by the eye’s sensitivity
- **Preuve :** <https://www.w3.org/WAI/WCAG22/Understanding/relative-luminance.html> : the relative brightness of any point in a colorspace, normalized to 0 for darkest black and 1 for lightest white ; <https://wikipedia.com/wiki/Lightness> : snippet: perceptual lightness, not to be confused with luminance; human lightness perception is non-linear relative to light
- **Où :** `src/ux/data.{en,fr}.json` → `nodes.physics-relative-luminance.desc`

## library/research-methodology

### E1 · faux · gravité moyenne

- **Texte :** An archive (Zenodo, or HAL in France) keeps a file and gives it such an identifier.
- **Problème :** 'Such an identifier' refers to the DOI of the previous sentence. Zenodo mints DOIs; HAL gives every deposit its own HAL identifier (hal-00000000). The only DOI assignment by HAL's operator that was found is a 2026 project limited to theses.
- **Correction proposée :** An archive keeps a file and gives it a permanent identifier: a DOI on Zenodo, its own HAL number on HAL in France.
- **Preuve :** <https://static.ccsd.cnrs.fr/en/principles/> : HAL assigns a unique identifier to each deposit. This identifier is formatted as hal-00000000. [...] The other existing identifiers (DOI, arxivId, PMID, etc.) of a document are exposed in the deposit. ; <https://www.ccsd.cnrs.fr/?p=18652> : The CCSD will assign DOIs to versions of theses deposited by authors in HAL [...] Implementation in HAL is scheduled for the end of the first half of 2026.
- **Où :** `src/research/data.{en,fr}.json` → `cards.preprint-review.what.1`

### E2 · faux · gravité moyenne

- **Texte :** The amendment says so.
- **Problème :** The published amendment does not say that the first campaign's results had been seen when the rule was applied. It gives the load as the only reason. The page therefore credits the protocol with a disclosure it does not contain, on a page about integrity.
- **Correction proposée :** The amendment gives the load as the only reason and does not mention it; this page does.
- **Preuve :** Amendment, before the second campaign. The first campaign (data/excluded-loaded-start/) started with a load of 7.8, against the rule above. It is set aside for that reason alone, and kept. run.py now refuses to start in that case. Nothing else changes.
- **Où :** `src/research/data.{en,fr}.json` → `cards.exploratory-confirmatory.worked.steps.1`

### E3 · trompeur · gravité faible

- **Texte :** The rule had been written before, so the campaign was set aside
- **Problème :** The protocol lists 'load below 3 at the start' among the conditions held, but its Exclusions section says none were planned. The condition was written before; the decision to exclude a campaign that breaks it was not.
- **Correction proposée :** The condition had been written before, though not as an exclusion rule, so the campaign was set aside
- **Preuve :** no other heavy job (load below 3 at the start). [...] Exclusions. None planned. A run that fails stops the campaign, which starts again from zero.
- **Où :** `src/research/data.{en,fr}.json` → `journey.steps.discard.body`

### E4 · imprécis · gravité faible

- **Texte :** batch-half has a fine narrow interval, around a number that means nothing
- **Problème :** The interval of batch-half is [0.032, 0.165], a factor of 5.2 between its ends. On the ratio scale that is about as wide as nice 19's [0.037, 0.212] (factor 5.7), so it is not narrow. It is only far from 1. Line 33 ('The last line is precise and worthless') has the same problem.
- **Correction proposée :** batch-half has an interval far from 1, around a number that means nothing
- **Preuve :** batch-half p99 (us) 0.070 [0.032, 0.165] UNFAIR: half the load ; computed: 0.165/0.032 = 5.2; 0.212/0.037 = 5.7
- **Où :** `src/research/data.{en,fr}.json` → `cards.effect-size-intervals.avoid`

## library/history

### F1 · trompeur · gravité faible

- **Texte :** all men are mortal, Socrates is a man, so Socrates is mortal
- **Problème :** Reads as Aristotle's own example. The Socrates syllogism appears nowhere in his logical works; it is a later textbook example.
- **Correction proposée :** all men are mortal, all Greeks are men, so all Greeks are mortal
- **Preuve :** <https://dwheeler.com/essays/all-men-are-mortal.html> : It does not come from Aristotle ... Aristotle did not say anything like this example. ; <https://www.wikipedia.org/wiki/Term_logic> : snippet: frequently quoted as though from Aristotle, but in fact, it is nowhere in the Organon
- **Où :** `src/stack/stories/events-1.json` → `syllogism.1`

### F2 · imprécis · gravité faible

- **Texte :** Between 1985 and 1991 the Science Museum in London built Babbage’s second design to tolerances possible in his century: 8,000 parts, about 5 metric tons, and it works.
- **Problème :** Only the calculating section (half of the 8,000 parts) was finished in 1991. The 8,000 parts and 5 tons describe the machine with its printer, completed in 2002.
- **Correction proposée :** Between 1985 and 2002 the Science Museum in London built Babbage’s second design to tolerances possible in his century, the calculating part by 1991 and the printer last: 8,000 parts, about 5 metric tons, and it works.
- **Preuve :** <https://www.computerhistory.org/babbage/modernsequel/> : The calculating section was finished in 1991 ... and the printing and stereotyping apparatus was completed in 2002. Its 8,000 parts are equally split between the calculating section and the output apparatus. It weighs five tons ; <https://en.wikipedia.org/wiki/Difference_engine> : In 2002, the printer which Babbage originally designed for the difference engine was also completed.
- **Où :** `src/stack/stories/events-1.json` → `difference-engine.2`

### F3 · imprécis · gravité faible

- **Texte :** the US Army hires around 200 women at the University of Pennsylvania
- **Problème :** Sources disagree (75, 80, nearly 100, at least 200), and library_figures line 184 says 'About 80 women there', so the two pages contradict each other.
- **Correction proposée :** the US Army employs dozens of women, up to 200 by some counts, at the University of Pennsylvania
- **Preuve :** <https://en.wikipedia.org/wiki/ENIAC> : At least 200 women had been hired by the Moore School of Engineering to work as "computers" ; <https://en.wikipedia.org/wiki/Ruth_Teitelbaum> : a group of about 80 women worked through complex differential calculations ; <https://en.wikipedia.org/wiki/Kathleen_Antonelli> : A total of about 75 female computers were employed at the Moore School in this period ; <https://aps.org/publications/apsnews/202212/history.cfm> : snippet: nearly a hundred women, including the six who would later program the ENIAC
- **Où :** `src/stack/stories/events-1.json` → `eniac.0`

### F4 · périmé · gravité faible · extrait seulement

- **Texte :** at speeds up to 800 gigabits per second in data centres
- **Problème :** IEEE 802.3dj, approved on 9 December 2026, standardizes 1.6 Tb/s Ethernet; pre-standard 1.6T modules were already shipping.
- **Correction proposée :** at speeds up to 1.6 terabits per second in the standard approved in December 2026
- **Preuve :** <https://techblog.comsoc.org/2026/12/12/what-the-ieee-802-3dj-standard-and-1-6tbe-mean-for-high-speed-lans-and-infiniband/> : snippet: formally approved the spec as IEEE Std 802.3dj-2026 on December 9, 2026; MAC parameters for 1.6 Tb/s ; <https://www.techrepublic.com/article/news-ieee-1-6-tbps-ethernet-standard/> : snippet (title): IEEE Approves 1.6 Tbps Ethernet: What IT Should Check
- **Où :** `src/stack/stories/events-2.json` → `ethernet.2`

## library/figures

### F6 · faux · gravité moyenne

- **Texte :** He taught at MIT, where he made his first tests with punched cards, then worked for the census administration.
- **Problème :** The order is reversed. He worked on the 1880 census first, where Billings gave him the idea, then taught at MIT from 1882, then joined the Patent Office.
- **Correction proposée :** He worked on the 1880 census, then taught at MIT, where he made his first tests with punched cards.
- **Preuve :** <https://mathshistory.st-andrews.ac.uk/Biographies/Hollerith/> : he joined the US Census Bureau as a statistician ... The idea in fact came from Dr John Shaw Billings ... In 1882 Hollerith joined the Massachusetts Institute of Technology ... In 1884 he obtain a post in the U.S. Patent Office ; <https://en.wikipedia.org/wiki/Herman_Hollerith> : In 1882, Hollerith joined the Massachusetts Institute of Technology where he taught mechanical engineering and conducted his first experiments with punched cards.
- **Où :** `src/stack/stories/figures-3.json` → `herman-hollerith.0`

### F7 · faux · gravité moyenne

- **Texte :** only 58 of the book’s 71 chapters survive
- **Problème :** 18 of the 71 are lost, which leaves 53. The Wikipedia biography gives 58, but its article on the book and the Stanford Encyclopedia both give 18 lost.
- **Correction proposée :** only 53 of the book’s 71 chapters survive
- **Preuve :** <https://plato.stanford.edu/entries/mohism/texts.html> : 71 books, of which 18 are now lost ; <https://en.wikipedia.org/wiki/Mozi_(book)> : The Mozi originally comprised 71 chapters. Of these, 18 have been lost ; computed: 71 - 18 = 53
- **Où :** `src/stack/stories/figures-1.json` → `mozi.2`

### F8 · faux · gravité moyenne

- **Texte :** He then added signs for “for every” and “there exists”, which can be nested.
- **Problème :** Begriffsschrift has a sign for generality only. Existence is written with that sign and two negations. library_history line 64 lists the signs correctly.
- **Correction proposée :** He then added a sign for “for every”, which can be nested and, combined with “not”, also expresses “there exists”.
- **Preuve :** <https://en.wikipedia.org/wiki/Begriffsschrift> : based on negation, material conditional and universal quantification. Other connectives and existential quantification are provided as definitions ... Existential quantification ¬∀x¬F(x)
- **Où :** `src/stack/stories/figures-1.json` → `gottlob-frege.1`

### F5 · imprécis · gravité faible

- **Texte :** With a doctorate in applied mathematics from MIT, McIlroy joined Bell Labs in 1958.
- **Problème :** He joined in 1958 but the PhD is dated 1959.
- **Correction proposée :** McIlroy joined Bell Labs in 1958 and received his doctorate in applied mathematics from MIT the following year.
- **Preuve :** <https://en.wikipedia.org/wiki/Douglas_McIlroy> : a Ph.D. in applied mathematics from MIT in 1959 ... McIlroy joined Bell Laboratories in 1958
- **Où :** `src/stack/stories/figures-2.json` → `douglas-mcilroy.0`

## library/performance

### A19 · trompeur · gravité faible

- **Texte :** If the two overlap, there is nothing to conclude.
- **Problème :** Overlapping spreads do not rule out a real difference; the difference itself has to be tested.
- **Correction proposée :** If the two overlap, do not conclude by eye: repeat more, or test the difference itself.
- **Preuve :** <https://pmc.ncbi.nlm.nih.gov/articles/PMC99228/> : overlapping confidence intervals do not demonstrate that group means are not statistically significantly different from each other ; <https://cscu.cornell.edu/wp-content/uploads/ci.pdf> : if they have overlapping confidence intervals, it is not necessarily true that they are not significantly different
- **Où :** `src/performance/data.{en,fr}.json` → `cards.noise.what.1`

### A20 · imprécis · gravité faible

- **Texte :** 1 thread at 79%
- **Problème :** The pidstat excerpt shown for this step gives 78.25% for the main thread. Lines 18 and 42 repeat 79%.
- **Correction proposée :** 1 thread at 78%
- **Preuve :** computed: 62.25 + 16.00 = 78.25
- **Où :** `src/performance/data.{en,fr}.json` → `journey.steps.thread.tag`

### A21 · trompeur · gravité faible

- **Texte :** on-cpu 787.36ms 30.1 % blocked: uninterruptible 1.891s 72.3 %
- **Problème :** The excerpt implies a window of about 2.6 s, while the text says the export takes 1.02 s, and the shares add up to 102.4%. Neither is explained. These are the owner's measurements, so only they can settle it.
- **Correction proposée :** keep the figures, and add that the run was slower under observation (about 2.6 s) and that shares can exceed 100% - if the author confirms it
- **Preuve :** computed: 0.787/0.301 = 2.62 s; 1.891/0.723 = 2.62 s; 30.1 + 72.3 = 102.4
- **Où :** `src/performance/data.{en,fr}.json` → `journey.steps.disk-cause.code.text`

## library/security

### G9 · périmé · gravité moyenne · extrait seulement

- **Texte :** Take ANSSI's SecNumacadémie MOOC
- **Problème :** The MOOC was taken offline on 28 February 2026 for a rebuild; ANSSI announced a return at the end of 2026. No source confirming a relaunch was found; recheck before editing. The ANSSI pages could not be opened, only their search summary was read.
- **Correction proposée :** Take ANSSI's SecNumacadémie MOOC once it reopens (closed for a rebuild since February 2026)
- **Preuve :** <https://cyber.gouv.fr/actualites/le-mooc-secnumacademie-en-cours-devolution> : snippet: the current MOOC would leave the platform on 28 February 2026, with a new training platform to follow ; <https://cyber.gouv.fr/le-mooc-secnumacademie> : snippet: the platform is currently closed for a rebuild
- **Où :** `src/security/data.{en,fr}.json` → `specs.grc.start.1`

### G10 · faux · gravité moyenne

- **Texte :** OSMOSIS or TCM PEH-OSINT certifications
- **Problème :** No TCM certification called PEH-OSINT was found. TCM's OSINT certification is the PORP; the OSMOSIS one is the OSC.
- **Correction proposée :** OSMOSIS OSC or TCM PORP certifications
- **Preuve :** <https://certifications.tcm-sec.com/porp/> : Practical OSINT Research Professional (PORP) Certification - TCM Security ; <https://osmosisinstitute.org/osc/> : The OSMOSIS Association Open-Source Certification establishes a recognized foundation
- **Où :** `src/security/data.{en,fr}.json` → `specs.osint.certs.2`

### G11 · imprécis · gravité faible

- **Texte :** Many model formats (PyTorch .pt/.bin) rely on pickle, which runs code on load.
- **Problème :** True of pickle, but since PyTorch 2.6 torch.load uses a restricted unpickler by default (weights_only=True); arbitrary code runs with older versions, weights_only=False or other pickle loaders.
- **Correction proposée :** Many model formats (PyTorch .pt/.bin) rely on pickle, which can run code on load (PyTorch restricts this by default since 2.6).
- **Preuve :** <https://docs.pytorch.org/docs/2.15/generated/torch.load.html> : torch.load(f, map_location=None, pickle_module=pickle, *, weights_only=True, ...) ; <https://dev-discuss.pytorch.org/t/bc-breaking-change-torch-load-is-being-flipped-to-use-weights-only-true-by-default-in-the-nightlies-after-137602/2573> : snippet: change the default for the weights_only argument of torch.load from False to True in the nightlies (and version >= 2.6)
- **Où :** `src/security/data.{en,fr}.json` → `nodes.l17-model-supply-chain.desc`

## library/hardware/ram

### K1 · faux · gravité faible

- **Texte :** Samsung and SK hynix: EUV used from the 1a generation
- **Problème :** Samsung already mass-produced DRAM with EUV on the previous generation, 1z, in 2020 (one mask). Only SK hynix started at 1a.
- **Correction proposée :** Samsung: EUV used from its 1z generation (2020), on one layer; SK hynix: from 1a
- **Preuve :** <https://news.samsung.com/global/samsung-begins-mass-production-of-16gb-lpddr5-dram-at-worlds-largest-semiconductor-line> : Built on Samsung's third-generation 10nm-class (1z) process ... the first memory to be mass produced using EUV technology (Aug. 30, 2020) ; <https://www.techinsights.com/blog/samsung-d1z-lpddr5-dram-euv-lithography-euvl-memory-techstream-blog> : For D1z 12 Gb LPDDR5 devices, Samsung adopted EUV lithography technology limited to only one mask
- **Où :** `src/ram/data.{en,fr}.json` → `cards.dram-process.examples.0`

### K2 · imprécis · gravité faible

- **Texte :** Since the 1a generation, EUV lithography has gradually replaced
- **Problème :** EUV entered DRAM production one generation earlier, on one layer of Samsung's 1z.
- **Correction proposée :** Since the 1z and 1a generations, EUV lithography has gradually replaced
- **Preuve :** <https://news.samsung.com/global/samsung-begins-mass-production-of-16gb-lpddr5-dram-at-worlds-largest-semiconductor-line> : Built on Samsung's third-generation 10nm-class (1z) process ... the first memory to be mass produced using EUV technology (Aug. 30, 2020) ; <https://www.techinsights.com/blog/samsung-d1z-lpddr5-dram-euv-lithography-euvl-memory-techstream-blog> : For D1z 12 Gb LPDDR5 devices, Samsung adopted EUV lithography technology limited to only one mask
- **Où :** `src/ram/data.{en,fr}.json` → `cards.dram-process.what.1`

### K3 · imprécis · gravité faible

- **Texte :** ≈ 600 to 1,000 rows (measured on DDR4)
- **Problème :** The study the page cites (DRAMScope) measures 576 to 832 rows on DDR4, as line 664 of the same page says; no DDR4 chip in its table reaches 1,000.
- **Correction proposée :** ≈ 580 to 830 rows (measured on DDR4)
- **Preuve :** <https://arxiv.org/pdf/2405.02499> : DDR4 table: 11 × 640-row + 2 × 576-row; 4 × 832-row + 1 × 768-row; 2 × 688-row + 1 × 672-row
- **Où :** `src/ram/data.{en,fr}.json` → `cards.mat.numbers.0.v`

## library/hardware/hdd

### K5 · imprécis · gravité faible

- **Texte :** For fifty years, a sector held 512 bytes.
- **Problème :** 512 bytes was not the sector size for the fifty years before 2010: the first drive used 100-character sectors and IBM's 1960s drives variable-length records. Seagate says 'over 30 years'.
- **Correction proposée :** For over thirty years, a sector held 512 bytes.
- **Preuve :** <https://www.seagate.com/blog/advanced-format-4k-sector-hard-drives-master-ti/> : snippet: For over 30 years, data stored on hard drives has been formatted into small logical blocks called sectors, with a legacy sector size of 512 bytes ; <https://en.wikipedia.org/wiki/Disk_sector> : the 1957 IBM 350 disk storage, had ten 100-character sectors per track
- **Où :** `src/hdd/data.{en,fr}.json` → `cards.sector.what.1`

### K6 · imprécis · gravité faible

- **Texte :** ≈ 270 to 285 MB/s at the edge (20 TB)
- **Problème :** The upper bound leaves out the 20 TB drive the page itself cites, the Ultrastar DC HC560, rated at 291 MB/s; 285 is the Exos X20.
- **Correction proposée :** ≈ 285 to 291 MB/s at the edge (20 TB)
- **Preuve :** <https://documents.westerndigital.com/content/dam/doc-library/en_us/assets/public/western-digital/product/data-center-drives/ultrastar-dc-hc500-series/data-sheet-ultrastar-dc-hc560.pdf> : Sustained transfer rate (MB/s, max) / (MiB/s, max): 291/277 ; <https://cdn.blueally.com/diskdataworks/datasheets/exos-x20-channel-ds2080-2111us-en_us.pdf> : Max. Sustained Transfer Rate OD (MB/s,MiB/s) 285/272
- **Où :** `src/hdd/data.{en,fr}.json` → `cards.sata.numbers.2.v`

### K7 · imprécis · gravité faible

- **Texte :** ≈ 270 to 285 MB/s (20 TB)
- **Problème :** The upper bound leaves out the 20 TB drive the page itself cites, the Ultrastar DC HC560, rated at 291 MB/s; 285 is the Exos X20.
- **Correction proposée :** ≈ 285 to 291 MB/s (20 TB)
- **Preuve :** <https://documents.westerndigital.com/content/dam/doc-library/en_us/assets/public/western-digital/product/data-center-drives/ultrastar-dc-hc500-series/data-sheet-ultrastar-dc-hc560.pdf> : Sustained transfer rate (MB/s, max) / (MiB/s, max): 291/277 ; <https://cdn.blueally.com/diskdataworks/datasheets/exos-x20-channel-ds2080-2111us-en_us.pdf> : Max. Sustained Transfer Rate OD (MB/s,MiB/s) 285/272
- **Où :** `src/hdd/data.{en,fr}.json` → `cards.zones.numbers.0.v`

## library/hardware/motherboard

### L1 · faux · gravité faible

- **Texte :** 24-phase regulator for the cores
- **Problème :** The maker's page gives 20 stages for the cores (20+1+2+1+1). One review prints 24+2+1; the maker's figure should prevail.
- **Correction proposée :** 20-stage regulator for the cores
- **Preuve :** <https://asrock.com/MB/Intel/Z890%20Taichi/index.us.asp> : snippet: 20+1+2+1+1 Power Phase Design, 110A SPS for VCore ; <https://www.tomshardware.com/pc-components/motherboards/asrock-z890-taichi-lite-review> : Taichi Lite (same PCB according to wccftech's review title): RAA229130 controller 'onto 20 Renesas R2209004 110A MOSFETs' in a teamed configuration ; <https://wccftech.com/review/asrock-z890-taichi-motherboard-review/2/> : origin of the 24 figure (via WebFetch): '24+2+1 (VCore/ VccGT/VccAUX) phase SPS VRM power delivery'
- **Où :** `src/motherboard/data.{en,fr}.json` → `cards.atx-board.examples.3`

### L2 · faux · gravité faible

- **Texte :** ASRock Z890 Taichi: 24+2+1, 110 A stages
- **Problème :** Same error as line 83: ASRock gives 20+1+2+1+1, with 110 A stages for the cores.
- **Correction proposée :** ASRock Z890 Taichi: 20+1+2+1+1, 110 A stages for the cores
- **Preuve :** <https://asrock.com/MB/Intel/Z890%20Taichi/index.us.asp> : snippet: 20+1+2+1+1 Power Phase Design, 110A SPS for VCore ; <https://www.tomshardware.com/pc-components/motherboards/asrock-z890-taichi-lite-review> : Taichi Lite (same PCB according to wccftech's review title): RAA229130 controller 'onto 20 Renesas R2209004 110A MOSFETs' in a teamed configuration ; <https://wccftech.com/review/asrock-z890-taichi-motherboard-review/2/> : origin of the 24 figure (via WebFetch): '24+2+1 (VCore/ VccGT/VccAUX) phase SPS VRM power delivery'
- **Où :** `src/motherboard/data.{en,fr}.json` → `cards.vrm.examples.1`

### L3 · non vérifié · gravité faible

- **Texte :** On Core Ultra 200S, the processor holds a second engine of the same kind, which goes through the chipset to read the same flash.
- **Problème :** Two searches found no official source for a second engine in the Core Ultra 200S processor, nor for its flash path. The datasheet returned HTTP 403. Not contradicted either. Fix left identical: keep the sentence only if the author has a source, otherwise delete it.
- **Correction proposée :** On Core Ultra 200S, the processor holds a second engine of the same kind, which goes through the chipset to read the same flash.
- **Preuve :** <https://cdrdv2-public.intel.com/832586/832586-006.pdf> : not readable: HTTP 403; web searches returned no official statement either way
- **Où :** `src/motherboard/data.{en,fr}.json` → `cards.management-engine.what.2`

## library/hardware/keyboard

### M1 · faux · gravité moyenne

- **Texte :** Its patents expired around 2014, and many makers have since produced switches with the same dimensions
- **Problème :** The 2014 date is a widely repeated claim with no patent behind it. The MX switch patent US 4,467,160 was filed on 12 July 1983 (German priority DE 3229465, 6 August 1982) and expired in July 2003; a 20-year German term from 1982 ends earlier still. A later MX Clear patent (German application of April 1987) would also have run out by 2007. The many clones did become common in the 2010s, but not because a patent lapsed in 2014.
- **Correction proposée :** Its original patent expired in the early 2000s, and many makers now produce switches with the same dimensions
- **Preuve :** <https://patents.google.com/patent/US4467160A/en> : Low profile switch; Original Assignee Cherry Electrical Products Corp; Priority 1982-08-06; Filing date 1983-07-12; 2003-07-12 Anticipated expiration; Status Expired - Lifetime ; <https://telcontar.net/KBK/Cherry/MX> : 1982-08-06 Date of patent application by Cherry Mikroschalter for MX White, German patent 3229465; 1983-07-12 Filing date of US patent for MX White, US patent 4467160; 1987-04-24 Application date for MX Clear patent, German patent 3713775
- **Où :** `src/keyboard/data.{en,fr}.json` → `cards.key-switch.what.2`

### M2 · imprécis · gravité faible

- **Texte :** ≈ 55 cN at 2 mm
- **Problème :** 55 cN is the peak of the bump (pressure point), which comes before the contact. At the contact itself Cherry gives 45 cN. The line for the MX Red uses the actuation force, so the table compares two different quantities.
- **Correction proposée :** ≈ 45 cN at 2 mm, after a 55 cN bump
- **Preuve :** <https://cdn.sparkfun.com/assets/6/b/7/9/b/MX2A_BROWN-Datasheet-EN_US.pdf> : Pre-Travel 2 mm; Actuation force 45 cN; Initial force 30 cN; Pressure point force 55 cN
- **Où :** `src/keyboard/data.{en,fr}.json` → `cards.switch-types.numbers.1.v`

### M3 · imprécis · gravité faible

- **Texte :** ≈ 60 cN at 2.2 mm
- **Problème :** Same mix-up as for the MX Brown: 60 cN is the pressure-point peak, while the actuation force is 50 cN.
- **Correction proposée :** ≈ 50 cN at 2.2 mm, after a 60 cN bump
- **Preuve :** <https://cdn.sparkfun.com/assets/f/4/4/1/4/MX2A_BLUE-Datasheet-EN_US.pdf> : Pre-Travel 2.2 mm; Actuation force 50 cN; Initial force 25 cN; Pressure point force 60 cN
- **Où :** `src/keyboard/data.{en,fr}.json` → `cards.switch-types.numbers.2.v`

## library/algorithms

### D1 · périmé · gravité élevée

- **Texte :** Dmitry Vyukov, Bounded MPMC queue <https://www.1024cores.net/home/lock-free-algorithms/queues/bounded-mpmc-queue>
- **Problème :** The cited domain no longer serves Vyukov's site: every URL answers 301 to seru88id.io, an online gambling page. The site is sending readers there from both the English and French pages. The author's original Google Sites copy is still online with the same content.
- **Correction proposée :** Dmitry Vyukov, Bounded MPMC queue <https://sites.google.com/site/1024cores/home/lock-free-algorithms/queues/bounded-mpmc-queue>
- **Preuve :** <https://www.1024cores.net/home/lock-free-algorithms/queues/bounded-mpmc-queue> : HTTP/2 301, location: https://seru88id.io/home/lock-free-algorithms/queues/bounded-mpmc-queue ; <https://seru88id.io/> : Seru88 Resmi - Situs iGaming Aman, Transparan & Tepercaya ; <https://sites.google.com/site/1024cores/home/lock-free-algorithms/queues/bounded-mpmc-queue> : 1024cores - Bounded MPMC queue (page live, HTTP 200)
- **Où :** `src/algorithms/data.{en,fr}.json` → `cards.lock-free-queues.sources.1.t`

### D2 · imprécis · gravité faible

- **Texte :** PostgreSQL chooses the order of its joins this way up to a dozen tables.
- **Problème :** With default settings the genetic planner takes over at 12 FROM items, so exhaustive planning stops at 11. Moreover explicit JOINs and sub-queries are only merged into one list while it has at most 8 items (join_collapse_limit, from_collapse_limit), so many queries stop earlier.
- **Correction proposée :** PostgreSQL chooses the order of its joins this way for fewer than twelve tables, by default.
- **Preuve :** <https://www.postgresql.org/docs/current/runtime-config-query.html> : Use genetic query optimization to plan queries with at least this many FROM items involved. ... The default is 12. / from_collapse_limit ... The default is eight. / join_collapse_limit ... By default, this variable is set the same as from_collapse_limit
- **Où :** `src/algorithms/data.{en,fr}.json` → `cards.dynamic-programming.focus`

## library/product-owner

### A22 · faux · gravité faible · extrait seulement

- **Texte :** Jeff Gothelf and Josh Seiden, “Outcomes Over Output”
- **Problème :** The book is by Josh Seiden alone, as line 267 of the same page says.
- **Correction proposée :** Josh Seiden, “Outcomes Over Output”
- **Preuve :** <https://www.barnesandnoble.com/w/outcomes-over-output-joshua-seiden/1137283817> : snippet: Josh Seiden (also listed as Joshua Seiden) wrote Outcomes Over Output, published in 2019
- **Où :** `src/product/data.{en,fr}.json` → `cards.product-goal.further.1`

## library/hardware/npu

### H14 · périmé · gravité moyenne

- **Texte :** It is rented from Google, whereas a GPU can be bought.
- **Problème :** In its Q1 2026 results Alphabet announced TPU sales to select customers for their own data centers.
- **Correction proposée :** It is mostly rented from Google, which announced sales to a few large customers in 2026, whereas anyone can buy a GPU.
- **Preuve :** <https://finance.yahoo.com/markets/stocks/article/google-to-sell-tpu-chips-to-select-customers-in-latest-shot-at-nvidia-214900221.html> : it plans to sell its custom Tensor Processing Units (TPUs) to select customers who will install the chips in their own data centers. The move is a change from Google's prior strategy
- **Où :** `src/npu/data.{en,fr}.json` → `cards.gpu-comparison.what.2`

## library/hardware/gpu

### H15 · imprécis · gravité faible

- **Texte :** ≈ 130 ns, or ≈ 360 cycles (measured on GB203)
- **Problème :** Two measurements on two chips are merged: 130 ns comes from GB202 (RTX PRO 6000), 358 cycles from GB203. Same merge on lines 289 (329 ns on GB202, 877 cycles on GB203), 418 and 669. The orders of magnitude stand.
- **Correction proposée :** ≈ 130 ns (measured on GB202); ≈ 360 cycles (measured on GB203)
- **Preuve :** <https://chipsandcheese.com/p/blackwell-nvidias-massive-gpu> : L2 latency on Blackwell regresses to just over 130 ns [...] The RTX PRO 6000 Blackwell's VRAM latency is manageable at 329 ns ; <https://arxiv.org/html/2507.10789v2> : For standard L2 hits, the GB203 exhibits a fixed latency of approximately 358 cycles
- **Où :** `src/gpu/data.{en,fr}.json` → `cards.l2-cache.numbers.1.v`

## library/hardware/nic

### I16 · imprécis · gravité faible · extrait seulement

- **Texte :** ≈ 16 to 48 GB
- **Problème :** "RAM on board" of a DPU: the same card quotes the BlueField-4 for throughput and cores and lists the Intel E2100, but both exceed this range.
- **Correction proposée :** ≈ 16 to 64 GB, 128 on the BlueField-4
- **Preuve :** <https://www.naddod.com/de/blog/nvidia-bluefield-4-dpu-powers-gigascale-ai-factories> : snippet: 128 GB LPDDR5 DRAM; 512 GB on-board SSD (secondary source) ; <https://www.mouser.com/datasheet/2/612/Intel_Infrastructure_Processing_Unit_Adapter_E2100-3532626.pdf> : snippet: E2100-CCQDA2 with 64GB of onboard memory (search summary)
- **Où :** `src/nic/data.{en,fr}.json` → `cards.smartnic.numbers.2.v`

## library/hardware/ssd

### K4 · imprécis · gravité faible

- **Texte :** operation 4 to 8 times shorter
- **Problème :** Internal inconsistency: the page gives ≈ 0.1 ms in SLC and ≈ 0.5 to 1.5 ms in TLC (lines 32, 876, 969, 1043), which is 5 to 15 times. No external source settled the ratio.
- **Correction proposée :** operation 5 to 15 times shorter
- **Preuve :** computed: 0.5/0.1 = 5; 1.5/0.1 = 15
- **Où :** `src/ssd/data.{en,fr}.json` → `journey.steps.s17.tag`

## library/hardware/psu

### L4 · imprécis · gravité faible

- **Texte :** Two of them, connected to ground or left open in the cable, tell the card what power it may draw: 150, 300, 450 or 600 W.
- **Problème :** Ground/open combinations encode only 600, 450, 300 and 0 W. 150 W is encoded by joining the two sense pins to each other, not to ground. On modular supplies the coding must be done inside the supply, not in the cable.
- **Correction proposée :** Two of them, connected to ground, left open or joined together by the supply, tell the card what power it may draw: 150, 300, 450 or 600 W.
- **Preuve :** <https://cdrdv2-public.intel.com/336521/336521_Rev2p1a.pdf> : Table 3-6 and 3.3.1: 'For the 150 watt configuration, the SENSE0 & SENSE1 pins must be shorted to each other but must remain floating (high impedance) with respect to ground'; modular supplies 'must configure the SENSE0 and SENSE1 pins only within the power supply'
- **Où :** `src/psu/data.{en,fr}.json` → `cards.connector-12v2x6.what.0`

## library/hardware/battery

### L5 · périmé · gravité faible

- **Texte :** 46.5% in 2022, target 63% by end 2027
- **Problème :** Correct for 2022, but the 2023 figure is published: 48.8%. The 'fewer than half' statement on line 664 still holds.
- **Correction proposée :** 48.8% in 2023, target 63% by end 2027
- **Preuve :** <https://www.eea.europa.eu/en/european-zero-pollution-dashboards/indicators/collection-rate-for-portable-batteries-and-accumulators-indicator> : 'between 2011 and 2023, waste battery collection rates increased 14% percent points (from 35% to 48.8%)'; 'at least 63% of waste portable batteries by the end of 2027'
- **Où :** `src/battery/data.{en,fr}.json` → `cards.recycling.numbers.1.v`

## library/hardware/cooling

### L6 · imprécis · gravité faible

- **Texte :** Maximum pull, for 40 µm openings
- **Problème :** The value given on the next line, 3.5 kPa, is 2σ/r for a pore RADIUS of 40 µm. An opening 40 µm wide (radius 20 µm) would pull about 7 kPa, twice as much.
- **Correction proposée :** Maximum pull, for pores 40 µm in radius
- **Preuve :** computed: σ(water, 38 °C) ≈ 0.070 N/m; 2×0.070/40e-6 = 3.5 kPa; 2×0.070/20e-6 = 7.0 kPa
- **Où :** `src/cooling/data.{en,fr}.json` → `cards.wick.numbers.2.k`

## library/hardware/touch

### M4 · trompeur · gravité moyenne

- **Texte :** and still 50 to 200 ms according to a recent study, all apps included
- **Problème :** The range appears in the introduction of the 2023 Nishida et al. paper (which the page cites elsewhere), but that paper did not measure it: it repeats the figure from Ng et al. 2012 and Deber et al. 2016. 'Still' and 'recent study' make old figures look like a new measurement of current phones, and that passage says nothing about 'all apps included'. The page names no source here, so the link to this paper is inferred.
- **Correction proposée :** and research papers of 2012 to 2016 put commercial touchscreens at 50 to 200 ms
- **Preuve :** <https://arxiv.org/html/2408.02525v1> : With commercial touch screens, this latency ranges from 50 to 200 ms and is perceptible to their users (Ng et al., 2012; Deber et al., 2016)
- **Où :** `src/touch/data.{en,fr}.json` → `cards.latency-budget.what.1`

## library/hardware/gps

### N1 · faux · gravité moyenne

- **Texte :** come to about 114 billion wavelengths
- **Problème :** Off by a factor of 1,000: 21,670 km divided by the 19.03 cm wavelength of L1 is about 114 million wavelengths, not 114 billion. The page itself gives a 19-centimetre wave and a 21,670 km path. The French page has the same error (114 milliards).
- **Correction proposée :** come to about 114 million wavelengths
- **Preuve :** computed: 299792458 / 1575.42e6 = 0.19029 m; 21,670,000 m / 0.19029 m = 1.139e8 = 114 million
- **Où :** `src/gps/data.{en,fr}.json` → `cards.l1-signal.focus`
