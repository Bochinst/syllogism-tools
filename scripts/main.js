let derivs = [];

const Rule1 = {
    name : "Rule1",
    latex: function(S){
        derivs.push({
            quantity : "all",
            quality : "positive",
            states : [S, S]
        })
        return `\\begin{prooftree}\\AxiomC{}\\UnaryInfC{$\\Pi^+(${S},${S})$}\\end{prooftree}`;
    },
    viable: true
}

const Barbara = {
    name : "Barbara",
    latex: function(M, P, S){
        derivs.push({
            quantity : "all",
            quality : "positive",
            states : [S, P]
        })
        return `\\begin{prooftree}\\AxiomC{$\\Pi^+(${M},${P})$}\\AxiomC{$\\Pi^+(${S},${M})$}\\RightLabel{Barbara}\\BinaryInfC{$\\Pi^+(${S},${P})$}\\end{prooftree}`;
    },
    viable: function(deriv1, deriv2){
        let deriv1Type = deriv1.quantity == "all" && deriv1.quality == "positive";
        let deriv2Type = deriv2.quantity == "all" && deriv2.quality == "positive";
        let intersect = deriv1.states.filter(value => deriv2.states.includes(value));
        return (deriv1Type && deriv2Type && !intersect.empty);
    }    
}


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
    let tree = "";
    let rule = this.id;
    switch (rule){
        case "Rule1": 
            rule = Rule1;
            if(rule.viable){
                let s = prompt("Variable: ");
                tree = document.createTextNode(rule.latex(s));
            }
            break;
        case "Barbara":
            rule = Barbara;
            let deriv1 = derivs[0];
            let deriv2 = derivs[1];
            if(rule.viable(deriv1, deriv2)){
                tree = document.createTextNode(rule.latex(deriv1.states[0], deriv1.states[1], deriv2.states[0]));
            }
            break;
    }

    if (tree) {
        proofTree.appendChild(tree);        
        MathJax.typeset();
    }
}