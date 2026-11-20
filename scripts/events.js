MathJax = {
            loader: {
                paths: {
                    mathjax: 'https://cdn.jsdelivr.net/npm/mathjax@4'
                            }
                                },
            options: {
                menuOptions: {
                    settings: {
                        enrich: false,         // true to enable semantic-enrichment
                                }
                                     }
                                        }
                };


var premisses = document.getElementById("premisses-list");
var addPremiss = document.getElementById("premisses-button");


var proofTree = document.getElementById("proofTree");

var button1 = document.getElementById("button1");
var barbaraButton = document.getElementById("Barbara");

addPremiss.addEventListener("click", generateInput);
button1.addEventListener("click", generateProofTree);
barbaraButton.addEventListener("click", generateProofTree)

function generateInput(){
    var newPremiss = document.createElement("li");
    var span = document.createElement("span");
    var input = document.createElement("input");
    span.appendChild(input);
    newPremiss.appendChild(span);
    premisses.appendChild(newPremiss);
}

function generateProofTree(){
    var rule = this.id;
    if (ruleViable(rule)) {
        var tree = document.createTextNode(buildTree(rule));

        MathJax.startup.document.clearMathItemsWithin([proofTree]);
        MathJax.texReset();
        MathJax.tex2mml('\\begingroupSandbox');

        if (proofTree.hasChildNodes) {
            proofTree.replaceChild(tree, proofTree.firstChild);
        } else {
            proofTree.appendChild(tree);
        }
        
        MathJax.typesetPromise();
  }
    }


function ruleViable(rule){
    if (rule == "Barbara"){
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