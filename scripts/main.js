const premisses = document.getElementById("premisses");
const addPremiss = document.getElementById("addPremiss");

const proofTree = document.getElementById("proofTree");

const ruleBtn = document.getElementsByClassName("ruleBtn");

addPremiss.addEventListener("click", generateInput);
for (let i=0; i < ruleBtn.length; i++) {
    ruleBtn[i].addEventListener("click", generateProofTree);  
}


function generateInput(){
    let newPremiss = document.createElement("li");
    let input = document.createElement("input");
    newPremiss.appendChild(input);
    premisses.appendChild(newPremiss);
}

function generateProofTree(){
    let rule = this.id;
    if (ruleViable(rule)) {
        var tree = document.createTextNode(buildTree(rule));
        proofTree.appendChild(tree);
        
       MathJax.typeset();
  }
    }


function ruleViable(rule){
    if (rule == "Barbara"){
        // for all trees in proofTree divider, get all the lowermost statements
            // look into mathjax container
        // for all lowermost statements get: quantity, quality, variable 1, variable 2
        // look
        const mjx_cnt = premisses.getElementsByTagName("li");
        for (let i = 0; i < mjx_cnt.length; i++){
            let li = mjx_cnt[i];
            alert(li);
        }
        
        return false;
    }
    return true;
}

function buildTree(rule){
    switch (rule) {
        case "button1": return "\\begin{prooftree}\\AxiomC{}\\UnaryInfC{$\\Pi^+(S,S)$}\\end{prooftree}";
        break;
        case "Barbara": return "\\begin{prooftree}\\AxiomC{$\\Pi^+(M,P)$}\\AxiomC{$\\Pi^+(S,M)$}\\RightLabel{Barbara}\\BinaryInfC{$\\Pi^+(S,P)$}\\end{prooftree}"
        break;
    }
}