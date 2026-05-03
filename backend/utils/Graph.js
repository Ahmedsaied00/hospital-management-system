class Graph {
    constructor() {
        this.nodes = {};
    }

    // إضافة منطقة جديدة للخريطة
    addNode(node) {
        this.nodes[node] = {};
    }

    // إضافة طريق بين منطقتين مع المسافة (الوزن)
    addEdge(node1, node2, weight) {
        this.nodes[node1][node2] = weight;
        this.nodes[node2][node1] = weight; // لأن الطريق رايح جاي
    }

    // خوارزمية ديكسترا لحساب أقصر مسار
    dijkstra(startNode, endNode) {
        let times = {};
        let backtrace = {};
        let pq = [];

        // تهيئة المسافات
        for (let node in this.nodes) {
            if (node === startNode) {
                times[node] = 0;
                pq.push({ node: node, time: 0 });
            } else {
                times[node] = Infinity;
                pq.push({ node: node, time: Infinity });
            }
        }

        while (pq.length > 0) {
            // ترتيب الطابور عشان ناخد أقصر مسافة دايماً (Priority Queue)
            pq.sort((a, b) => a.time - b.time);
            let currentNode = pq.shift().node;

            if (currentNode === endNode) {
                let path = [];
                let current = endNode;
                while (current !== startNode) {
                    path.push(current);
                    current = backtrace[current];
                }
                path.push(startNode);
                return {
                    distance: times[endNode],
                    path: path.reverse()
                };
            }

            for (let neighbor in this.nodes[currentNode]) {
                let time = times[currentNode] + this.nodes[currentNode][neighbor];
                if (time < times[neighbor]) {
                    times[neighbor] = time;
                    backtrace[neighbor] = currentNode;
                    // تحديث الطابور
                    pq.push({ node: neighbor, time: time });
                }
            }
        }
        return { distance: Infinity, path: [] };
    }
}

module.exports = Graph;