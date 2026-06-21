# 考点10：DFS/BFS 与图搜索问题

## 1. 考纲原文

10. 简述深度优先和广度优先算法的思想，采用该算法思想能解决经典的图上搜索问题：topo 序、任务调度、关键路径和强联通区域问题。

## 2. 本考点到底考什么

本考点先考 DFS/BFS 的基本框架，再考这些框架如何被“插入处理语句”后变成具体算法。DFS/BFS 是底层搜索工具；topo 序、任务调度、关键路径、强连通分量是图搜索的应用（出自《09-GTraverse.ppt》第13-17张幻灯片；《10-DAGApp.ppt》第3张幻灯片）。

期末答题要能把“算法流程、正确性依据、复杂度”连起来：DFS 用三色状态和递归回溯；BFS 用队列和 FIFO；拓扑排序用 DFS 完成时间；任务调度用依赖图的拓扑序；关键路径用 `est/eft`；强连通分量用两次 DFS 和转置图（出自《09-GTraverse.ppt》第5-6、13-20张幻灯片；《10-DAGApp.ppt》第8-34张幻灯片）。

## 3. 课件来源总览

| 课件文件 | 页码/幻灯片 | 必看内容 |
|---|---:|---|
| 09-GTraverse.ppt | 第3-29张幻灯片 | DFS/BFS、连通分量、三色状态、时间戳、边分类、白路径定理 |
| 10-DAGApp.ppt | 第3-35张幻灯片 | DAG、拓扑序、任务调度、关键路径、强连通分量 |
| 11-UndirectG.ppt | 第3-25张幻灯片 | 无向图 DFS、割点、双连通分量补充 |
| DynamicProgrammingReview.pdf | 第11页 | DAG 上 DFS+DP 最长路径补充 |

## 4. 从零理解本考点

小白三问：

- 为什么学：很多图算法不是全新发明，而是在 DFS/BFS 框架里插入不同处理语句；topo、任务调度、关键路径、强连通分量都属于这种用法（出自《09-GTraverse.ppt》第13-17张幻灯片；《10-DAGApp.ppt》第3张幻灯片）。
- 它是什么：DFS 用递归和三色状态一路深入再回溯，BFS 用队列按层扩展；DFS 的发现时间和完成时间能支持拓扑序、关键路径、SCC 等应用（出自《09-GTraverse.ppt》第5-6、17-18张幻灯片）。
- 怎么用：答题时先写搜索框架，再写插入点：topo 在 postorder 编号，关键路径在回溯时更新 `est/eft`，SCC 做一次 DFS 入栈再在转置图上按栈序 DFS（出自《10-DAGApp.ppt》第8-11、18-23、30-34张幻灯片）。

DFS 像走迷宫：发现一个点后，沿一条边尽量深入，走不动再回退。课件的 DFS 过程是：把 v 标记为 discovered；逐个检查边 `vw`；若 w 未发现就递归 `dfs(G,w)`；否则只检查边；最后把 v 标记为 finished（出自《09-GTraverse.ppt》第5张幻灯片）。

BFS 像水波纹：从起点开始，先扩展近的点，再扩展远的点。课件的 BFS 过程是：起点标记为 discovered 并入队；队列非空时取出队头 v，扫描 v 的邻居 w；若 w 未发现则标记并入队；最后 v finished（出自《09-GTraverse.ppt》第6张幻灯片）。

DFS 和 BFS 最大区别在“处理机会”。DFS 对一个点有发现时和完成时两个处理机会，完成时可以利用后代信息；BFS 通常只有出队时的一次处理机会（出自《09-GTraverse.ppt》第17张幻灯片）。因此 topo、关键路径、强连通分量这类依赖“后代处理完再决定当前点”的应用，常用 DFS 的完成时间或回溯信息（出自《10-DAGApp.ppt》第8-11、18-23、30-34张幻灯片）。

## 5. 必背定义、公式、递归式

- DFS 顶点三种状态：undiscovered、discovered but not finished、finished（出自《09-GTraverse.ppt》第5张幻灯片）。
- BFS 使用队列 `pending`，队列插入在 back、删除在 front，更新策略是 FIFO（出自《09-GTraverse.ppt》第6张幻灯片）。
- DFS 时间戳：`discoverTime[v]` 记录 v 变灰时间，`finishTime[v]` 记录 v 变黑时间；`active(v)` 是 v 处于 gray 的时间段（出自《09-GTraverse.ppt》第18张幻灯片）。
- 邻接表 DFS 连通分量复杂度：`Θ(m+n)`，因为所有邻接表总长度为 `2m` 且只遍历一次（出自《09-GTraverse.ppt》第10张幻灯片）。
- 拓扑序定义：给有向图每个顶点分配互异编号，使每条边 `vw ∈ E` 满足 v 的编号小于 w 的编号（出自《10-DAGApp.ppt》第6张幻灯片）。
- 有向图有拓扑序当且仅当它是 DAG（出自《10-DAGApp.ppt》第12张幻灯片）。
- 关键路径公式：无依赖任务 `est=0`；有依赖任务的 `est` 是依赖任务 `eft` 的最大值；`eft=est+duration`（出自《10-DAGApp.ppt》第15张幻灯片）。
- DAG 最长路补充递推：`L(s)=max{L(w)+Weight(s,w)|(s,w)∈E}`，其中 `L(w)` 表示从 w 到 e 的最长路径长度（出自《DynamicProgrammingReview.pdf》第11页）。

## 6. 算法思想与步骤

DFS 通用框架：初始化 color 为 white；按某个顺序扫描所有顶点；遇到 white 顶点就调用 `dfs`；递归中可插入 preorder processing、tree edge processing、backtrack processing、nontree edge checking、postorder processing（出自《09-GTraverse.ppt》第13-14张幻灯片）。

BFS 通用框架：初始化 color；按某个顺序扫描顶点；遇到 white 顶点启动 BFS；BFS 内部用队列保存 pending 顶点，出队一个顶点后扫描邻接表，把 white 邻居标记并入队（出自《09-GTraverse.ppt》第15-16张幻灯片）。

拓扑序算法：在 DAG 上用 DFS，在 postorder 位置递增 `topoNum` 并给 `topo[v]` 赋值，得到反向拓扑序；该算法复杂度为 `Θ(m+n)`（出自《10-DAGApp.ppt》第8-10张幻灯片）。

任务调度：建立依赖图，顶点是任务，边 `vw` 表示执行 v 依赖 w 完成；若依赖图存在拓扑序，就按拓扑序安排任务（出自《10-DAGApp.ppt》第13张幻灯片）。

关键路径：DFS 中维护 `duration`、`critDep`、`eft`；从依赖任务 w 回溯或检查已完成邻居 w 时，如果 `eft[w]` 更大，就更新当前任务 v 的 `est` 和 `critDep[v]`，最后令 `eft[v]=est+duration[v]`（出自《10-DAGApp.ppt》第18-22张幻灯片）。

强连通分量：第一阶段在 G 上 DFS，并在 postorder 时把顶点压入 `finishStack`；第二阶段构造转置图 `G^T`，按栈弹出顺序在 `G^T` 上 DFS，每棵 DFS 树对应一个 SCC，并设置 `scc[v]=leader`（出自《10-DAGApp.ppt》第30-31张幻灯片）。

## 7. 复杂度与证明思路

DFS 连通分量复杂度为 `Θ(m+n)`：wrapper 初始化和外层循环线性于 n，DFS 中邻接表只遍历一次，所有邻接表总长度为 `2m`（出自《09-GTraverse.ppt》第10张幻灯片）。

DFS 活动区间证明工具：若 w 是 v 的 DFS 后代，则 `active(w)` 真包含于 `active(v)`；无祖先/后代关系的两个顶点 active 区间不相交；若 `active(w) ⊆ active(v)`，则 w 是 v 的后代（出自《09-GTraverse.ppt》第22-24张幻灯片）。

白路径定理：w 是 v 在 DFS 树中的后代，当且仅当 v 刚被发现时，从 v 到 w 存在一条全由 white 顶点组成的路径；课件证明使用对白路径长度的归纳（出自《09-GTraverse.ppt》第27-28张幻灯片）。

拓扑排序正确性：DAG 中任意边不可能是 back edge，否则形成环；对其它边类型有 `finishTime(v)>finishTime(w)`，所以 postorder 编号得到反向拓扑序（出自《10-DAGApp.ppt》第11张幻灯片）。

关键路径正确性：访问 `eft[w]` 时 w 不能是 gray，否则有环；所以 w 必为 black 且 `eft[w]` 已初始化。每个 `eft` 只赋值一次并满足定义，复杂度与 DFS 相同，为 `Θ(n+m)`（出自《10-DAGApp.ppt》第23张幻灯片）。

强连通分量正确性：第二阶段每次弹出的 white 顶点是第一阶段某强连通分量的 leader；第二阶段每棵 DFS 树恰好包含一个强连通分量（出自《10-DAGApp.ppt》第33-34张幻灯片）。转置图不改变 SCC 集合，压缩图是无环图（出自《10-DAGApp.ppt》第24-25张幻灯片）。

无向图补充：无向图 DFS 中一条边可能以相反方向遍历两次，非树边处理要排除直接 parent；若应用插入语句为常数时间，无向图 DFS 时间仍为 `Θ(m+n)`，额外空间为 `Θ(n)`（出自《11-UndirectG.ppt》第4、7-10张幻灯片）。

## 8. 期末答题模板

概念题模板：DFS 写“三色状态 + 递归深入 + 回溯完成”；BFS 写“队列 + FIFO + 按层扩展”；若问区别，写 DFS 有发现/完成两个处理机会，BFS 通常只有出队处理机会（出自《09-GTraverse.ppt》第5-6、17张幻灯片）。

算法设计题模板：先说明图的表示，再写 sweep 外壳，再写核心 DFS/BFS；如果是 topo，就在 DFS postorder 填 `topo`；如果是任务调度，就先建依赖图再拓扑排序；如果是关键路径，就维护 `est/eft/critDep`；如果是 SCC，就写 G 上 DFS 入栈、`G^T` 上按栈序 DFS（出自《09-GTraverse.ppt》第13-16张幻灯片；《10-DAGApp.ppt》第8-34张幻灯片）。

证明题模板：topo 证明抓住“DAG 无 back edge”；关键路径证明抓住“访问 `eft[w]` 时 w 已 black”；SCC 证明抓住“finishStack 弹出的是 leader，转置图第二次 DFS 每棵树正好一个 SCC”（出自《10-DAGApp.ppt》第11、23、33-34张幻灯片）。

## 9. 小白易错点

- DFS 不是“随便走走”，必须有 white/gray/black 三色状态（出自《09-GTraverse.ppt》第5张幻灯片）。
- BFS 必须用队列体现 FIFO，否则就不是课件中的 BFS skeleton（出自《09-GTraverse.ppt》第6、16张幻灯片）。
- 有向图有环时没有拓扑序；不能对任意有向图直接说能拓扑排序（出自《10-DAGApp.ppt》第7、12张幻灯片）。
- 任务调度的边方向要按课件写：`vw` 表示执行 v 依赖 w 完成（出自《10-DAGApp.ppt》第13张幻灯片）。
- 强连通分量不是一次 DFS 就结束；课件算法是 G 上 DFS、构造转置图、再 DFS（出自《10-DAGApp.ppt》第30-31张幻灯片）。
- 关键路径不是“边数最多的路”，而是由 `eft` 最大的依赖链决定（出自《10-DAGApp.ppt》第15-16张幻灯片）。

## 10. 考前背诵清单

- DFS：white/gray/black，递归深入，完成时回溯（出自《09-GTraverse.ppt》第5张幻灯片）。
- BFS：队列 FIFO，未发现邻居入队（出自《09-GTraverse.ppt》第6张幻灯片）。
- 邻接表搜索复杂度：`Θ(m+n)`（出自《09-GTraverse.ppt》第10张幻灯片）。
- 拓扑序：边从小编号指向大编号（出自《10-DAGApp.ppt》第6张幻灯片）。
- DAG 当且仅当存在拓扑序（出自《10-DAGApp.ppt》第12张幻灯片）。
- 关键路径：`est=max dependency eft`，`eft=est+duration`（出自《10-DAGApp.ppt》第15张幻灯片）。
- SCC：完成时间入栈，转置图按栈序 DFS（出自《10-DAGApp.ppt》第30-31张幻灯片）。
