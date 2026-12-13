
1. 基本语法
bash
rm 目标
注意：rm 没有回收站，删了基本找不回。

2. 删除文件
bash
rm a.txt
删除普通文件，直接删掉，不提示。

一次删多个：

bash
rm a.txt b.txt c.txt
3. 删除目录：必须加 -r
bash
rm -r docs
-r = recursive，递归删除目录及里面所有内容。

不加 -r 会报：

text
rm: cannot remove 'docs': Is a directory
删空目录也可以用 rmdir：

bash
rmdir empty-dir
但 rmdir 只能删空目录，目录里有东西就报错。

4. 常用选项
选项	含义	例子
-r	递归删除目录	rm -r docs
-f	强制删除，不提示，忽略不存在的文件	rm -f a.txt
-i	删除前逐个询问	rm -ri docs
-v	显示删除了什么	rm -rv docs
-f 很危险
bash
rm -rf docs
-r + -f = 递归强制删除，不提示、不报错、直接删光。路径写错就可能删掉重要东西。

-i 更安全
bash
rm -ri docs
每删一个文件都会问：

text
rm: remove regular file 'docs/a.txt'? 
输入 y 确认，n 跳过。适合第一次清理不确定的内容。