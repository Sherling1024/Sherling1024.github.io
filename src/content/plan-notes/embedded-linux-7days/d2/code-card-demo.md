代码卡演示：[[rm]] 命令。

## 基本语法

```bash
rm 目标
```

```output
$ rm a.txt
（无输出，文件被直接删除）
```

## 删除目录

```bash
rm -r docs
```

不加 -r 会报：

```output
rm: cannot remove 'docs': Is a directory
```
