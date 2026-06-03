HackerRank coding environments support Language Server Protocol (LSP) functionalities that enable advanced editor capabilities across different programming languages and question types. The features available depend on the environment selected for a coding question.

## LSP functionalities

The following table describes each LSP-powered feature and its availability across HackerRank coding environments.

| Feature | Description | Availability |
|---|---|---|
| Syntax Highlighting | Applies colors and styles to code based on language grammar, helping you identify keywords, variables, strings, comments, functions, and other code elements. | All environments |
| Problem Diagnostics | Detects and displays issues such as syntax errors, type errors, missing imports, or invalid references. Issues appear as red or yellow underlines, gutter markers, and entries in the Problems panel. | All environments |
| Go to Definition | Navigates directly to where a symbol is defined. Select Cmd + Click on a function, variable, class, or object to jump to its original declaration or implementation. | All environments |
| IntelliSense | Provides language-specific code suggestions while typing, including variables, functions, methods, classes, modules, keywords, and snippets based on the current code context. | All environments |
| Find References | Lists all locations where a selected symbol is used across the file or workspace. Access this through Cmd + Click, right-click context menus, or a **Find All References** command. | All environments |
| Hover Information | Displays contextual details when you hover over a symbol, including type information, documentation comments, function signatures, parameter details, and related metadata. | All environments |
| Code Actions | Provides quick fixes and refactoring options for the current code context, such as adding missing imports, fixing syntax issues, or applying recommended changes through a **Quick Fix** button. | All environments |
| Rename Symbol | Updates the name of a selected symbol consistently across the codebase, ensuring all valid references are renamed without requiring manual edits. | Vue.JS, React.JS, Node.JS |
| Format Document | Automatically adjusts code layout according to language-specific or project-defined formatting rules, including indentation, spacing, line breaks, and code alignment. | All environments except iOS (Swift) and Cucumber with Selenium (Java) |
| Workspace/Document Symbols | Allows you to search for symbols across the entire workspace to quickly locate definitions, classes, functions, or variables in large projects. | Vue.JS, React.JS, Node.JS, Flask, Spark (Scala), PySpark, .NET Core, Spring Boot, Django, Android (Kotlin), RAG |
| Go to Symbol in File | Allows you to quickly jump to a symbol within the current file. In Visual Studio Code, access this using Ctrl + Shift + O. | All environments |
| Inline Hints | Displays additional contextual information directly inside the editor without modifying the source code. For example, a hint such as `initialValue:` may appear before an argument to show which function parameter is being passed. | All environments |
| Code Lens | Displays actionable metadata above or near code elements, such as Run, Debug, References, or test-related actions. Click a Code Lens item for symbol-specific actions or insights. | All environments |
| Debugger | Allows you to inspect and control program execution. Common features include breakpoints, step execution, variable inspection, call stack navigation, and runtime evaluation. | All environments |

## Related Articles

- Introduction to HackerRank Coding Environments
- Question Types in HackerRank
