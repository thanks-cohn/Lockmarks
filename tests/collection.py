def collection(n=500,kind="mixed"):
    names=['  Élan', 'apple','Apple 11','Apple 2','9 lives','★ North','日本語','', 'A'*160,'Twin','Twin','Öresund']
    hosts=['atlas','moss','harbor','paper','prairie','saffron','studio','lab','river','guide']
    rows=[]
    for i in range(n):
        h=0 if kind=="one" else i if kind=="unique" else (0 if i<n*.35 else 1+(i%84))
        host=hosts[h] if h<len(hosts) else 'island-'+str(h)
        if h==32:host='long-hostname-for-collision-testing'
        rows.append(dict(id=str(1000+i),index=i,parentId='1',dateAdded=1672531200000+86400000*(i%365),title=names[i] if i<len(names) else f'{host.title()} field guide {i}',url=f'https://{host}.example.org/{i}'))
    return rows
