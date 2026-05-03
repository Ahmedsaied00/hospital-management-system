class TrieNode {
    constructor() {
        this.children = {};
        this.isEndOfWord = false;
        this.medicineData = null; // هنشيل هنا بيانات الدواء لما الكلمة تخلص
    }
}

class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    // إدخال دواء جديد في الشجرة
    insert(word, data) {
        let node = this.root;
        for (let char of word.toLowerCase()) {
            if (!node.children[char]) {
                node.children[char] = new TrieNode();
            }
            node = node.children[char];
        }
        node.isEndOfWord = true;
        node.medicineData = data;
    }

    // البحث عن كل الأدوية اللي بتبدأ بحروف معينة (Auto-complete)
    searchPrefix(prefix) {
        let node = this.root;
        for (let char of prefix.toLowerCase()) {
            if (!node.children[char]) return []; // لو مفيش، رجع مصفوفة فاضية
            node = node.children[char];
        }

        let results = [];
        this._collectWords(node, results);
        return results;
    }

    // دالة مساعدة لتجميع الكلمات من الشجرة
    _collectWords(node, results) {
        if (node.isEndOfWord) {
            results.push(node.medicineData);
        }
        for (let char in node.children) {
            this._collectWords(node.children[char], results);
        }
    }
}

module.exports = Trie;