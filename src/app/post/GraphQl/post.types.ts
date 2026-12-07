import { GraphQLBoolean, GraphQLID, GraphQLObjectType, GraphQLString } from "graphql";
import { graphQLUserType } from "../../user/graphQl/user.type";

export const graphQlPostTypes=new GraphQLObjectType({
    name:"PostTypes",
fields:{
id:{type:GraphQLID},
content:{type:GraphQLString},
allowsComments:{type:GraphQLBoolean},
user:{type:graphQLUserType}
}
})




export const graphQlPostResponse=new GraphQLObjectType({
    name:"PostResponse",
    fields:{
        message:{type:GraphQLString},
        success:{type:GraphQLBoolean},
        data:{type:graphQlPostTypes}
    }
})