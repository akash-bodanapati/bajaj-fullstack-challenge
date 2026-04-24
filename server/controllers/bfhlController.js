const processGraph = (data) => {
  let invalid_entries = [];
  let seen_edges = new Set();
  let duplicate_edges_set = new Set();
  
  // 1. Validation
  let valid_edges = [];
  for (let raw of data) {
    if (typeof raw !== 'string') {
      invalid_entries.push(String(raw));
      continue;
    }
    let s = raw.trim();
    if (/^[A-Z]->[A-Z]$/.test(s)) {
      let X = s[0];
      let Y = s[3];
      if (X === Y) {
        invalid_entries.push(s);
      } else {
        valid_edges.push(s);
      }
    } else {
      invalid_entries.push(s);
    }
  }
  
  // 2. Duplicates
  let unique_edges = [];
  for (let s of valid_edges) {
    if (seen_edges.has(s)) {
      duplicate_edges_set.add(s);
    } else {
      seen_edges.add(s);
      unique_edges.push(s);
    }
  }
  let duplicate_edges = Array.from(duplicate_edges_set);
  
  // 3. Multi-parent
  let parent_map = new Map();
  let kept_edges = [];
  for (let s of unique_edges) {
    let X = s[0], Y = s[3];
    if (!parent_map.has(Y)) {
      parent_map.set(Y, X);
      kept_edges.push([X, Y]);
    }
  }
  
  // 4. Build components
  let nodes = new Set();
  let adj_undirected = new Map();
  for (let [X, Y] of kept_edges) {
    nodes.add(X);
    nodes.add(Y);
    if (!adj_undirected.has(X)) adj_undirected.set(X, []);
    if (!adj_undirected.has(Y)) adj_undirected.set(Y, []);
    adj_undirected.get(X).push(Y);
    adj_undirected.get(Y).push(X);
  }
  
  let visited = new Set();
  let components = [];
  for (let n of nodes) {
    if (!visited.has(n)) {
      let comp = new Set();
      let queue = [n];
      visited.add(n);
      while (queue.length > 0) {
        let curr = queue.shift();
        comp.add(curr);
        let neighbors = adj_undirected.get(curr) || [];
        for (let neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
      components.push(comp);
    }
  }
  
  // Process components
  let hierarchies = [];
  let total_trees = 0;
  let total_cycles = 0;
  let largest_tree_root = ""; // Changed from null to ""
  let max_depth = 0;
  
  for (let comp of components) {
    let in_degree = new Map();
    let adj_directed = new Map();
    for (let n of comp) {
      in_degree.set(n, 0);
      adj_directed.set(n, []);
    }
    
    for (let [X, Y] of kept_edges) {
      if (comp.has(X) && comp.has(Y)) {
        adj_directed.get(X).push(Y);
        in_degree.set(Y, in_degree.get(Y) + 1);
      }
    }
    
    let roots = [];
    for (let [n, deg] of in_degree.entries()) {
      if (deg === 0) roots.push(n);
    }
    
    if (roots.length === 0) {
      // Pure cycle
      total_cycles++;
      let sorted_nodes = Array.from(comp).sort();
      let root = sorted_nodes[0];
      hierarchies.push({
        root: root,
        tree: {},
        has_cycle: true
      });
    } else {
      // Tree
      total_trees++;
      let root = roots[0];
      
      function buildTree(n) {
        let children = adj_directed.get(n) || [];
        children.sort();
        let tree_obj = {};
        let child_max_depth = 0;
        for (let c of children) {
          let res = buildTree(c);
          tree_obj[c] = res.tree;
          child_max_depth = Math.max(child_max_depth, res.depth);
        }
        return { tree: tree_obj, depth: 1 + child_max_depth };
      }
      
      let res = buildTree(root);
      hierarchies.push({
        root: root,
        tree: {
          [root]: res.tree
        },
        depth: res.depth
      });
      
      // Check for largest tree
      if (res.depth > max_depth) {
        max_depth = res.depth;
        largest_tree_root = root;
      } else if (res.depth === max_depth) {
        if (largest_tree_root === "" || root < largest_tree_root) {
          largest_tree_root = root;
        }
      }
    }
  }
  
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));
  
  // Return exact key order required by evaluator
  return {
    user_id: "akashbodanapati_01012000",
    email_id: "akash_bodanapati@srmap.edu.in",
    college_roll_number: "AP21110010000",
    hierarchies: hierarchies,
    invalid_entries: invalid_entries,
    duplicate_edges: duplicate_edges,
    summary: {
      total_trees: total_trees,
      total_cycles: total_cycles,
      largest_tree_root: largest_tree_root
    }
  };
};

const handleBfhlPost = (req, res) => {
  try {
    // 5. Confirm Content-Type: application/json
    if (!req.is('application/json')) {
      return res.status(400).json({
        is_success: false,
        message: "Content-Type must be application/json"
      });
    }

    const { data } = req.body;
    
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        message: "Invalid input"
      });
    }
    
    const response = processGraph(data);
    res.status(200).json(response);
  } catch (error) {
    console.error("Error processing graph data:", error);
    res.status(500).json({
      is_success: false,
      message: "Internal server error"
    });
  }
};

module.exports = {
  handleBfhlPost
};
